#!/bin/bash

# Cursor 浏览器打开脚本
# 支持跨平台打开浏览器

URL="http://localhost:3000"
PORT=3000

# 检查端口是否被占用
check_port() {
  if command -v lsof >/dev/null 2>&1; then
    if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null; then
      echo "✅ 端口 $PORT 正在使用中"
      return 0
    else
      echo "❌ 端口 $PORT 未被占用，请先启动开发服务器"
      return 1
    fi
  else
    echo "⚠️  无法检查端口状态，尝试直接打开浏览器"
    return 0
  fi
}

# 跨平台打开浏览器
open_browser() {
  case "$(uname -s)" in
    Darwin*)
      echo "🍎 在 macOS 上打开浏览器..."
      open "$URL"
      ;;
    Linux*)
      echo "🐧 在 Linux 上打开浏览器..."
      if command -v xdg-open >/dev/null 2>&1; then
        xdg-open "$URL"
      elif command -v google-chrome >/dev/null 2>&1; then
        google-chrome "$URL"
      elif command -v firefox >/dev/null 2>&1; then
        firefox "$URL"
      else
        echo "❌ 未找到可用的浏览器"
        exit 1
      fi
      ;;
    CYGWIN*|MINGW32*|MSYS*|MINGW*)
      echo "🪟 在 Windows 上打开浏览器..."
      start "$URL"
      ;;
    *)
      echo "❌ 不支持的操作系统: $(uname -s)"
      exit 1
      ;;
  esac
}

# 主执行流程
echo "🚀 正在打开项目代码..."
echo "📍 URL: $URL"

if check_port; then
  open_browser
  echo "✅ 浏览器已打开！"
else
  echo "💡 提示：请先运行 'npm start' 或 'npm run dev' 启动开发服务器"
  exit 1
fi