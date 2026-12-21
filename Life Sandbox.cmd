@echo off
cd /d "%~dp0"
title Life Sandbox
if exist "Life Sandbox 4.0\Life Sandbox.exe" (
  "Life Sandbox 4.0\Life Sandbox.exe"
) else (
  node server.mjs --open
)
if errorlevel 1 pause
