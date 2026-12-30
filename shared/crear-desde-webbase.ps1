[CmdletBinding(SupportsShouldProcess)]
param(
 [Parameter(Mandatory)][ValidatePattern('^[A-Za-z][A-Za-z0-9_-]{1,63}$')][string]$NewDisplayName,
 [string]$NewKebabName,[string]$NewCompactName,[string]$NewShortBrand,[string]$NewDatabaseName,
 [string]$ReposPath,[int]$ApiPort,[int]$VitePort,
 [ValidatePattern('^[a-zA-Z0-9.-]+$')][string]$DbHost='127.0.0.1',
 [ValidateRange(1,65535)][int]$DbPort=3306,
 [PSCredential]$DbCredential,[SecureString]$AdminPassword,
 [switch]$SinConfigurar
)
$ErrorActionPreference='Stop'
Set-StrictMode -Version Latest
$root=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if(!$ReposPath){$ReposPath=Split-Path $root}
$ReposPath=(Resolve-Path -LiteralPath $ReposPath).Path
$dest=[IO.Path]::GetFullPath((Join-Path $ReposPath $NewDisplayName))
if($dest.StartsWith($root+[IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase) -or (Test-Path -LiteralPath $dest)){throw 'Destino existente o dentro de la plantilla'}
if($NewDisplayName -match '^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$'){throw 'Nombre reservado'}
if(!$NewKebabName){$NewKebabName=($NewDisplayName -creplace '(?<=[a-z0-9])(?=[A-Z])','-' -replace '[_-]+','-').ToLowerInvariant()}
if(!$NewCompactName){$NewCompactName=$NewKebabName.Replace('-','')}
if(!$NewShortBrand){$NewShortBrand=$NewDisplayName -creplace '^Web(?=[A-Z])',''}
if(!$NewDatabaseName){$NewDatabaseName='sistema_'+($NewShortBrand -replace '[^A-Za-z0-9]','').ToLowerInvariant()}
if($NewCompactName -cnotmatch '^[a-z0-9]+$' -or $NewKebabName -cnotmatch '^[a-z0-9]+(-[a-z0-9]+)*$' -or $NewDatabaseName -cnotmatch '^[a-z][a-z0-9_]{0,63}$' -or $NewShortBrand -notmatch '^[a-z0-9 _-]+$'){throw 'Nombre no valido'}
$cfg=Get-Content (Join-Path $root 'proyecto.json') -Raw | ConvertFrom-Json
if($cfg.database -eq $NewDatabaseName -or $cfg.compact -eq $NewCompactName){throw 'Elegir base y cookie distintas de la plantilla'}
function Find-FreePort([int]$port,[int]$other,[bool]$fixed){
 while($port -gt 0 -and $port -le 65535){
 if($port -ne $other){
 $socket=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Any,$port)
 try{$socket.Start();return $port}catch{}finally{$socket.Stop()}
 }
 if($fixed){break}
 $port++
 }
 throw 'Puerto ocupado, repetido o fuera de rango'
}
$ApiPort=if($PSBoundParameters.ContainsKey('ApiPort')){Find-FreePort $ApiPort $VitePort $true}else{Find-FreePort 4020 $VitePort $false}
$VitePort=if($PSBoundParameters.ContainsKey('VitePort')){Find-FreePort $VitePort $ApiPort $true}else{Find-FreePort 5190 $ApiPort $false}
$files=git -C $root -c core.quotepath=false ls-files --cached
if($LASTEXITCODE -or !($files -contains 'server/.env.example')){throw 'Plantilla sin archivos versionados'}
Write-Host "$dest | $NewDatabaseName | $NewCompactName.sid | API $ApiPort | Vite $VitePort"
if(!$PSCmdlet.ShouldProcess($dest,'Crear sistema independiente')){return}
if(!$SinConfigurar){
 if(!$DbCredential){$DbCredential=Get-Credential -Message 'Credenciales MySQL del nuevo sistema'}
 if(!$AdminPassword){$AdminPassword=Read-Host 'Clave inicial de admin (12 a 72 bytes)' -AsSecureString}
 $initial=[Net.NetworkCredential]::new('admin',$AdminPassword).Password
 if($initial.Length -lt 12 -or [Text.Encoding]::UTF8.GetByteCount($initial) -gt 72 -or $initial -match '[\r\n''"]'){throw 'Clave inicial invalida'}
}
$utf=[Text.UTF8Encoding]::new($false)
function Write-ProjectText($rel,$value){[IO.File]::WriteAllText((Join-Path $dest $rel),$value,$utf)}
[void](New-Item -ItemType Directory -Path $dest)
foreach($rel in $files){
 if($rel -match '(^|/)(node_modules|dist|_deploy|uploads|\.git|\.local)/|(^|/)\.env(?!\.example$)|\.(log|bak|pem|key)$'){continue}
 $source=Join-Path $root $rel
 if((Get-Item -LiteralPath $source -Force).Attributes -band [IO.FileAttributes]::ReparsePoint){throw "Enlace no admitido: $rel"}
 $target=Join-Path $dest $rel
 [void][IO.Directory]::CreateDirectory((Split-Path $target))
 [IO.File]::Copy($source,$target)
}
foreach($d in '','client/','server/'){
 foreach($file in 'package.json','package-lock.json'){
 $rel=$d+$file
 if(Test-Path (Join-Path $dest $rel)){
 $raw=[IO.File]::ReadAllText((Join-Path $dest $rel))

 $suffix=if($d){'-'+$d.TrimEnd('/')}else{''}
 $oldName=(ConvertFrom-Json ([IO.File]::ReadAllText((Join-Path $root ($d+'package.json'))))).name
 Write-ProjectText $rel ($raw.Replace('"name": "'+$oldName+'"','"name": "'+$NewKebabName+$suffix+'"'))
 }
 }
}
$cfg.display=$NewDisplayName
$cfg.brand=$NewShortBrand
$cfg.compact=$NewCompactName
$cfg.database=$NewDatabaseName
$cfg.api=$ApiPort
$cfg.vite=$VitePort
Write-ProjectText 'proyecto.json' ($cfg | ConvertTo-Json)
$example=@"
APP_NAME=$NewDisplayName
DATABASE_URL="mysql://USER:PASSWORD@$DbHost$([char]58)$DbPort/$NewDatabaseName"
SESSION_SECRET=
SESSION_COOKIE_NAME=$NewCompactName.sid
PORT=$ApiPort
VITE_PORT=$VitePort
CORS_ORIGIN=http://localhost:$VitePort
FRONT_URL=http://localhost:$VitePort
ADMIN_PASSWORD=
SMTP_HOST=
SMTP_USER=
SMTP_PASS=
SMTP_PORT=587
SMTP_FROM=

"@
Write-ProjectText 'server/.env.example' $example
if(!$SinConfigurar){
 $bytes=New-Object byte[] 48
 $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
 try{$rng.GetBytes($bytes)}finally{$rng.Dispose()}
 $creds=[Uri]::EscapeDataString($DbCredential.UserName)+':'+[Uri]::EscapeDataString($DbCredential.GetNetworkCredential().Password)
 $local=$example.Replace('USER:PASSWORD',$creds).Replace('SESSION_SECRET=','SESSION_SECRET='+[Convert]::ToBase64String($bytes)).Replace('ADMIN_PASSWORD=',"ADMIN_PASSWORD='$initial'")
}
git init -q $dest
if($LASTEXITCODE){throw 'Fallo git init'}
git -C $dest add --all
if($LASTEXITCODE){throw 'Fallo git add'}
if(!$SinConfigurar){
 git -C $dest check-ignore -q server/.env
 if($LASTEXITCODE){throw 'Falta exclusion de server/.env'}
 Write-ProjectText 'server/.env' $local
}
Write-Host 'Listo. Crear la base vacia y ejecutar npm run setup, npm run db:init y npm run dev.'
