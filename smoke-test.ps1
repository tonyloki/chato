$ErrorActionPreference = "Stop"

$base = "http://localhost:5000/api"
$stamp = Get-Date -Format "yyyyMMddHHmmss"

function Assert-Ok {
  param(
    [bool]$Condition,
    [string]$Message
  )

  if (-not $Condition) {
    throw $Message
  }
}

function Auth-Headers {
  param([string]$Token)
  return @{ Authorization = "Bearer $Token" }
}

Write-Host "[1/8] Registering users..."

$u1 = @{ name = "Smoke One"; email = "smoke1_$stamp@test.dev"; password = "SmokePass123!" } | ConvertTo-Json
$u2 = @{ name = "Smoke Two"; email = "smoke2_$stamp@test.dev"; password = "SmokePass123!" } | ConvertTo-Json
$u3 = @{ name = "Smoke Three"; email = "smoke3_$stamp@test.dev"; password = "SmokePass123!" } | ConvertTo-Json

$r1 = Invoke-RestMethod -Method Post -Uri "$base/auth/register" -ContentType "application/json" -Body $u1
$r2 = Invoke-RestMethod -Method Post -Uri "$base/auth/register" -ContentType "application/json" -Body $u2
$r3 = Invoke-RestMethod -Method Post -Uri "$base/auth/register" -ContentType "application/json" -Body $u3

Assert-Ok ($null -ne $r1.token) "User1 register failed"
Assert-Ok ($null -ne $r2.token) "User2 register failed"
Assert-Ok ($null -ne $r3.token) "User3 register failed"

Write-Host "[2/8] Logging in users..."

$l1 = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType "application/json" -Body (@{ email = $r1.email; password = "SmokePass123!" } | ConvertTo-Json)
$l2 = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType "application/json" -Body (@{ email = $r2.email; password = "SmokePass123!" } | ConvertTo-Json)

Assert-Ok ($null -ne $l1.token) "User1 login failed"
Assert-Ok ($null -ne $l2.token) "User2 login failed"

Write-Host "[3/8] Testing protected auth routes..."

$me = Invoke-RestMethod -Method Get -Uri "$base/auth/me" -Headers (Auth-Headers $l1.token)
Assert-Ok ($me.email -eq $r1.email) "GET /auth/me mismatch"

$users = Invoke-RestMethod -Method Get -Uri "$base/auth/users?q=Smoke" -Headers (Auth-Headers $l1.token)
Assert-Ok ($users.Count -ge 2) "User search failed"

Write-Host "[4/8] Testing direct chat creation/fetch..."

$directChat = Invoke-RestMethod -Method Post -Uri "$base/chats" -Headers (Auth-Headers $l1.token) -ContentType "application/json" -Body (@{ userId = $r2._id } | ConvertTo-Json)
Assert-Ok ($directChat._id.Length -gt 0) "Direct chat create/access failed"

$allChats = Invoke-RestMethod -Method Get -Uri "$base/chats" -Headers (Auth-Headers $l1.token)
Assert-Ok ($allChats.Count -ge 1) "Fetch chats failed"

Write-Host "[5/8] Testing group chat lifecycle..."

$group = Invoke-RestMethod -Method Post -Uri "$base/chats/group" -Headers (Auth-Headers $l1.token) -ContentType "application/json" -Body (@{ groupName = "Smoke Group $stamp"; users = @($r2._id, $r3._id) } | ConvertTo-Json)
Assert-Ok ($group.isGroupChat -eq $true) "Group create failed"

$renamed = Invoke-RestMethod -Method Put -Uri "$base/chats/group/rename" -Headers (Auth-Headers $l1.token) -ContentType "application/json" -Body (@{ chatId = $group._id; groupName = "Smoke Group Renamed $stamp" } | ConvertTo-Json)
Assert-Ok ($renamed.groupName -like "Smoke Group Renamed*") "Group rename failed"

Write-Host "[6/8] Testing message send/read/search..."

$msg = Invoke-RestMethod -Method Post -Uri "$base/messages" -Headers (Auth-Headers $l1.token) -ContentType "application/json" -Body (@{ chatId = $directChat._id; message = "hello smoke test"; receiver = $r2._id } | ConvertTo-Json)
Assert-Ok ($msg._id.Length -gt 0) "Send message failed"

$list = Invoke-RestMethod -Method Get -Uri "$base/messages/$($directChat._id)" -Headers (Auth-Headers $l2.token)
Assert-Ok ($list.Count -ge 1) "Fetch messages failed"

$readAck = Invoke-RestMethod -Method Patch -Uri "$base/messages/$($directChat._id)/read" -Headers (Auth-Headers $l2.token)
Assert-Ok ($readAck.message -eq "Messages marked as read") "Mark read failed"

$searchMsg = Invoke-RestMethod -Method Get -Uri "$base/messages/search?q=hello" -Headers (Auth-Headers $l1.token)
Assert-Ok ($searchMsg.Count -ge 1) "Message search failed"

Write-Host "[7/8] Testing chat search..."

$chatSearch = Invoke-RestMethod -Method Get -Uri "$base/chats/search?q=Renamed" -Headers (Auth-Headers $l1.token)
Assert-Ok ($chatSearch.Count -ge 1) "Chat search failed"

Write-Host "[8/8] Smoke tests completed successfully"
Write-Host "RESULT: PASS"
