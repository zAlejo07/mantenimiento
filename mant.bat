@echo off
REM Cambia las rutas según tu estructura

REM Iniciar backend
start "" cmd /k "cd /d C:\Users\SENA\Desktop\mantenimiento\backM && npm run build && node build\index.js"

REM Iniciar frontend (modo producción, debe estar ya compilado)
start "" cmd /k "cd /d C:\Users\SENA\Desktop\mantenimiento\frontM && npx serve -s dist -l 5174"

exit