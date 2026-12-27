@echo off
cd /d "%~dp0build"
start "" http://localhost:5195/
node serve.mjs 5195
