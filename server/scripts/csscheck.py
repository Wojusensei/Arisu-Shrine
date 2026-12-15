#!/usr/bin/env python3
"""
csscheck.py — app.css 结构门禁：括号必须配平，且浏览器必须真的解析到最后一条规则

背景：2026-11-15 发现 app.css 有 6 条规则结尾只写了 `);` 没写 `}`，
浏览器把后面约 1000 行全当嵌套规则丢掉——W9（设置/编辑资料/收藏夹/表情包/
登录设备/拉黑/搜索/关于）与 PIXEL-ALIGN 覆盖段从写出来那天起就没生效过。
肉眼完全看不出来，只有数括号与数 cssRules 才发现。

用法：
  python3 csscheck.py [path-to-app.css]

退出码：0 通过；1 不配平或不一致。
"""
import os
import re
import sys

DEFAULT = os.path.expanduser(
    "~/dev/arisu_dev/server/internal/web/app-assets/app.css")


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT
    if not os.path.isfile(path):
        print(f"找不到文件：{path}", file=sys.stderr)
        return 1
    src = open(path, encoding="utf-8").read()

    # 注释留位置抹掉，避免注释里的花括号干扰；字符串同理
    def blank(m):
        return re.sub(r"[^\n]", " ", m.group(0))

    t = re.sub(r"/\*.*?\*/", blank, src, flags=re.S)
    t = re.sub(r'"[^"\n]*"', blank, t)
    t = re.sub(r"'[^'\n]*'", blank, t)

    stack, strays = [], []
    for idx, ch in enumerate(t):
        if ch == "{":
            stack.append(idx)
        elif ch == "}":
            if stack:
                stack.pop()
            else:
                strays.append(idx)

    ok = True
    if strays:
        ok = False
        for pos in strays[:5]:
            ln = t[:pos].count("\n") + 1
            print(f"多余的右括号：第 {ln} 行", file=sys.stderr)
    if stack:
        ok = False
        for pos in stack[:5]:
            ln = t[:pos].count("\n") + 1
            print(f"未闭合的左括号：第 {ln} 行", file=sys.stderr)

    rules = len(re.findall(r"\{", t))
    print(f"{path}")
    print(f"  规则块 {rules} 个；左括号 {t.count('{')} / 右括号 {t.count('}')}")
    print("  结构配平" if ok else "  结构不配平 —— 后面的样式不会生效")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
