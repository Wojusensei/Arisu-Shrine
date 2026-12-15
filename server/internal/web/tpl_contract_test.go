package web

// 模板字段契约测试：html/template 对「结构体上不存在的字段」要到执行时才报错，
// 而流式渲染时代错误表现为 HTTP 200 + 截断页（2026-11-18 生产事故形态）。
// 这里在 parse 树层面收集所有模板引用的字段段名，与全仓 Go 结构体字段 +
// 方法名集合对账：任何一段在整个服务端源码里都不存在，即视为契约破裂。
// 局限：字段在别的结构体上同名存在时查不出来；但「名字全然不存在」这一类
// （.Me.Avatar 事故正是这种）必被抓到。

import (
	"go/ast"
	"go/parser"
	"go/token"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"text/template/parse"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

// goFieldNames 递归收集 server/ 下所有 .go 的结构体字段名与方法名
func goFieldNames(t *testing.T) map[string]bool {
	names := map[string]bool{}
	root := "../.." // internal/web → server/
	err := filepath.Walk(root, func(path string, info os.FileInfo, err error) error {
		if err != nil || info.IsDir() {
			if err == nil && info.IsDir() && (info.Name() == "node_modules" || info.Name() == "web" && strings.HasSuffix(path, "server/web")) {
				return filepath.SkipDir
			}
			return err
		}
		if !strings.HasSuffix(path, ".go") || strings.HasSuffix(path, "_test.go") {
			return nil
		}
		fset := token.NewFileSet()
		f, perr := parser.ParseFile(fset, path, nil, 0)
		if perr != nil {
			t.Logf("跳过解析失败的文件 %s: %v", path, perr)
			return nil
		}
		ast.Inspect(f, func(n ast.Node) bool {
			switch v := n.(type) {
			case *ast.Field: // 结构体字段（含同行多字段）
				if id, ok := v.Type.(*ast.Ident); ok && id.Name == "" {
					return true
				}
				for _, name := range v.Names {
					names[name.Name] = true
				}
			case *ast.FuncDecl:
				if v.Recv != nil && v.Name.IsExported() { // 带接收者的导出方法
					names[v.Name.Name] = true
				}
			}
			return true
		})
		return nil
	})
	if err != nil {
		t.Fatalf("遍历源码失败: %v", err)
	}
	return names
}

// collectFieldIdents 从模板 parse 树收集所有字段段名（FieldNode 全部段 +
// VariableNode 去掉 $ 变量根之后的段）
func collectFieldIdents(tree *parse.Tree, into map[string]bool) {
	var walk func(node parse.Node)
	walk = func(node parse.Node) {
		switch v := node.(type) {
		case *parse.ListNode:
			if v == nil {
				return
			}
			for _, n := range v.Nodes {
				walk(n)
			}
		case *parse.ActionNode:
			if v == nil {
				return
			}
			walk(v.Pipe)
		case *parse.IfNode:
			walk(v.Pipe)
			walk(v.List)
			walk(v.ElseList)
		case *parse.WithNode:
			walk(v.Pipe)
			walk(v.List)
			walk(v.ElseList)
		case *parse.RangeNode:
			walk(v.Pipe)
			walk(v.List)
			walk(v.ElseList)
		case *parse.TemplateNode:
			walk(v.Pipe)
		case *parse.PipeNode:
			if v == nil {
				return
			}
			for _, cmd := range v.Cmds {
				walk(cmd)
			}
		case *parse.CommandNode:
			if v == nil {
				return
			}
			for _, arg := range v.Args {
				walk(arg)
			}
		case *parse.FieldNode: // .A.B.C
			for _, id := range v.Ident {
				into[id] = true
			}
		case *parse.VariableNode: // $x.A.B —— 跳过变量根本身
			for _, id := range v.Ident[1:] {
				into[id] = true
			}
		case *parse.ChainNode: // (expr).A.B —— 首段是管道结果
			for _, id := range v.Field {
				into[id] = true
			}
		case *parse.BoolNode, *parse.NumberNode, *parse.StringNode, *parse.TextNode,
			*parse.IdentifierNode, *parse.DotNode, *parse.NilNode, *parse.BreakNode, *parse.CommentNode:
			// 字面量、点、nil、break 与函数名（identifier 走 funcMap，不必对账字段）
		}
	}
	walk(tree.Root)
}

func TestTemplatesOnlyReferenceExistingFields(t *testing.T) {
	names := goFieldNames(t)

	// 与 webTmpl 同一入口触发解析（Funcs + ParseFS）
	_ = (&Web{}).webTmpl()

	used := map[string]bool{}
	for _, tpl := range webTemplates.Templates() {
		if tpl.Tree == nil || tpl.Name() == "" {
			continue
		}
		collectFieldIdents(tpl.Tree, used)
	}
	if len(used) == 0 {
		t.Fatal("没有收集到任何字段引用，扫描器本身失效")
	}

	// 标准库方法（time.Time.Unix 等）不在服务端源码里，单列白名单
	stdMethods := map[string]bool{"Unix": true}
	var missing []string
	for id := range used {
		if !names[id] && !stdMethods[id] {
			missing = append(missing, id)
		}
	}
	if len(missing) > 0 {
		t.Errorf("模板引用了全仓不存在的字段/方法（%d 个）：%s", len(missing), strings.Join(missing, "、"))
	}
}

// webRender 缓冲落盘：模板执行报错必须得到显式 500，而不是 200 + 截断页。
func TestWebRenderErrorsAreLoud(t *testing.T) {
	w := &Web{Log: zap.NewNop()}
	_ = w.webTmpl() // 触发解析

	gin.SetMode(gin.TestMode)
	rec := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(rec)
	c.Request = httptest.NewRequest(http.MethodGet, "/login", nil)

	// login.html 引用了 .Title/.Auth 等 struct 字段；喂一个空 struct 必然报错
	w.webRender(c, http.StatusOK, "login.html", struct{}{})

	if rec.Code != http.StatusInternalServerError {
		t.Errorf("模板出错应返回 500，实际 %d", rec.Code)
	}
	if strings.Contains(rec.Body.String(), "</html>") || strings.Contains(rec.Body.String(), "登录") {
		t.Errorf("出错时不应吐出模板内容，实际响应前 120 字节：%q", rec.Body.String()[:min(120, rec.Body.Len())])
	}

	// 正常数据必须原样 200 且完整闭合
	rec2 := httptest.NewRecorder()
	c2, _ := gin.CreateTestContext(rec2)
	c2.Request = httptest.NewRequest(http.MethodGet, "/login", nil)
	w.webRender(c2, http.StatusOK, "login.html", loginData{
		webPage: webPage{Title: "登录", Auth: true, AuthClass: "login-page", Page: "auth"},
	})
	if rec2.Code != http.StatusOK || !strings.Contains(rec2.Body.String(), "</html>") {
		t.Errorf("正常渲染应 200 且 </html> 闭合，实际 %d", rec2.Code)
	}
}
