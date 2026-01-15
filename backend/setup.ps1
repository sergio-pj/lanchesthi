<#
setup.ps1 - Automatiza criação do .venv, instalação de dependências, seed e opcionalmente inicia o servidor.

Uso:
  # executar com o Python padrão do sistema
  powershell -ExecutionPolicy Bypass -File .\setup.ps1

  # usar um executável Python específico (ex: Python 3.11)
  powershell -ExecutionPolicy Bypass -File .\setup.ps1 -PythonExe "C:\\Path\\to\\python311\\python.exe"

  # iniciar servidor no final
  powershell -ExecutionPolicy Bypass -File .\setup.ps1 -StartServer
#>

param(
    [string]$PythonExe = "python",
    [switch]$StartServer
)

function Write-Ok($msg){ Write-Host "[OK] $msg" -ForegroundColor Green }
function Write-Warn($msg){ Write-Host "[WARN] $msg" -ForegroundColor Yellow }
function Write-Err($msg){ Write-Host "[ERR] $msg" -ForegroundColor Red }

Write-Host "== Setup backend: criando .venv e instalando dependências =="

# Tentar detectar 'py -3.11' automaticamente quando o usuário não informou um caminho
if($PythonExe -eq 'python'){
    try{
        & py -3.11 -V > $null 2>&1
        $PythonExe = 'py -3.11'
        Write-Ok "Usando 'py -3.11' como executável Python"
    } catch {
        Write-Warn "Não foi possível detectar 'py -3.11'. Usando '$PythonExe' como informado. Se tiver Python 3.11 instalado, passe o caminho com -PythonExe."
    }
}

# Verificar se o executável Python existe
try{
    & $PythonExe -V > $null 2>&1
} catch {
    Write-Err "Não foi possível executar '$PythonExe'. Passe o caminho completo para o Python 3.10/3.11 ou instale-o e marque 'Add to PATH'."
    exit 1
}

# Apagar .venv antigo se existir
if(Test-Path ".\.venv"){
    Write-Host "Removendo .venv existente..."
    try{
        Remove-Item -Recurse -Force .\.venv -ErrorAction Stop
        Write-Ok ".venv removido (Remove-Item)"
    } catch {
        Write-Warn "Remove-Item falhou, tentando remoção via cmd (rmdir)..."
        try{
            cmd /c "rmdir /s /q .venv"
            Write-Ok ".venv removido (rmdir)"
        } catch {
            Write-Err "Não foi possível remover .venv. Feche editores/terminals que possam estar usando arquivos dentro de .venv e tente novamente, ou remova manualmente como administrador."
            exit 1
        }
    }
}

Write-Host "Criando novo ambiente virtual com: $PythonExe"
try{
    & $PythonExe -m venv .venv
} catch {
    Write-Err "Falha ao criar venv com '$PythonExe'. Verifique se esse executável é do Python 3.10/3.11 e existe."
    exit 1
}
if(Test-Path ".\.venv\Scripts\python.exe"){
    Write-Ok "Ambiente virtual criado"
} else {
    Write-Err "Falha ao criar .venv"
    exit 1
}

$VenvPython = Join-Path -Path ".\.venv\Scripts" -ChildPath "python.exe"

Write-Host "Atualizando pip e instalando dependências..."
& $VenvPython -m pip install --upgrade pip
& $VenvPython -m pip install -r requirements.txt
if($LASTEXITCODE -ne 0){ Write-Err "Erro na instalação de dependências"; exit 1 }
Write-Ok "Dependências instaladas"

Write-Host "Executando seed para popular dados de exemplo..."
& $VenvPython scripts\seed.py
if($LASTEXITCODE -ne 0){ Write-Warn "Seed pode ter falhado. Verifique a saída acima." } else { Write-Ok "Seed executado" }

if($StartServer){
    Write-Host "Iniciando servidor uvicorn (pressione CTRL+C para parar)..."
    & $VenvPython -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
}

Write-Host "Setup concluído. Abra http://127.0.0.1:8000/docs no navegador para testar a API."
