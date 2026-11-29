$nodeDir = "C:\Users\Momina Shah\AppData\Local\Programs\nodejs"
$env:Path = "$nodeDir;$env:Path"
Set-Location "c:\Users\Momina Shah\Desktop\Proactive Real-Time Smog Level Monitoring & Alert System\frontend"
& "$nodeDir\node.exe" "./node_modules/vite/bin/vite.js" --host 0.0.0.0 --port 5173

