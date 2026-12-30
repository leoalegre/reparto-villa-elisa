param([string]$MariaBin='C:\Program Files\MariaDB 12.2\bin',[int]$Port=34719)
Set-StrictMode -Version Latest
if($env:DATABASE_URL -or $env:ADMIN_PASSWORD){throw 'Ejecutar en una consola sin DATABASE_URL ni ADMIN_PASSWORD heredadas.'}
$ErrorActionPreference='Stop'
if(!(Test-Path -LiteralPath (Join-Path $MariaBin 'mariadb-install-db.exe'))){throw 'Indicar -MariaBin con el directorio bin de MariaDB.'}
if((Resolve-Path .).Path -ne (Split-Path $PSScriptRoot)){throw 'Ejecutar desde la raiz del repositorio.'}
$ErrorActionPreference='Stop'
$homeTest=Join-Path $env:TEMP ('WebBaseChecks'+[guid]::NewGuid().ToString('N').Substring(0,8))
New-Item -ItemType Directory $homeTest | Out-Null
Write-Host $homeTest
$dbbin=$MariaBin
$pass=[guid]::NewGuid().ToString('N')

$dir=Join-Path $homeTest 'data'
& "$dbbin\mariadb-install-db.exe" "--datadir=$dir" "--password=$pass" "--port=$port" --silent
if($LASTEXITCODE){throw 'install db'}
$instance=Start-Process "$dbbin\mariadbd.exe" -WindowStyle Hidden -ArgumentList @('--no-defaults',("--datadir="+[char]34+$dir+[char]34),"--port=$port","--bind-address=127.0.0.1","--innodb-buffer-pool-size=32M","--log-error=test.err") -PassThru
try {
Start-Sleep -Seconds 2
if($instance.HasExited){Get-Content "$dir\test.err" -Tail 10;throw 'MariaDB'}
$cred=[pscredential]::new('root',(ConvertTo-SecureString -String $pass -AsPlainText -Force))
$api=44220
foreach($name in 'WebEnsayoA','WebEnsayoB'){
$admin=ConvertTo-SecureString -String ([guid]::NewGuid().ToString('N')+'A2') -AsPlainText -Force
.\shared\crear-desde-webbase.ps1 -NewDisplayName $name -ReposPath $homeTest -DbPort $port -DbCredential $cred -AdminPassword $admin -ApiPort $api -VitePort ($api+100)
$api++
Push-Location "$homeTest\$name"
try{
if(git ls-files -- server/.env){throw 'secret tracked'}
foreach($task in 'setup','db:init','db:init','pack-deploy'){
npm.cmd run $task *> "task.log"
if($LASTEXITCODE){Get-Content task.log -Tail 22;throw $task}
}
}finally{Pop-Location}
}
node scripts/test-integration.mjs "$homeTest\WebEnsayoA" "$homeTest\WebEnsayoB"
if($LASTEXITCODE){throw 'Fallo la verificacion de aislamiento'}
}finally{if(!$instance.HasExited){Stop-Process -Id $instance.Id}}
