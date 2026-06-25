$files = @(
    @{ name = "login.html"; url = "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzMzMGFiMGJkYTdkMTQ3MWJiY2YzODdkYTRkNTNlYjgyEgsSBxDP26LyuRUYAZIBIwoKcHJvamVjdF9pZBIVQhM1NjE3NDc5MDc0ODE4MDk2MTk2&filename=&opi=89354086" },
    @{ name = "home.html"; url = "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzY4NWZhMDhiNGQ3NjRhMjU5OGY2Y2FjNWUxODA4OTM4EgsSBxDP26LyuRUYAZIBIwoKcHJvamVjdF9pZBIVQhM1NjE3NDc5MDc0ODE4MDk2MTk2&filename=&opi=89354086" },
    @{ name = "music.html"; url = "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzQwYzNiYTQwMjU0ZjRkMWU5ZWIxNTNlMzQ2ZDRhOGFhEgsSBxDP26LyuRUYAZIBIwoKcHJvamVjdF9pZBIVQhM1NjE3NDc5MDc0ODE4MDk2MTk2&filename=&opi=89354086" },
    @{ name = "wall.html"; url = "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzI1MzkzMzAwMWJmZDRkNmU5YTFlM2QxYTcyMDdmNDkwEgsSBxDP26LyuRUYAZIBIwoKcHJvamVjdF9pZBIVQhM1NjE3NDc5MDc0ODE4MDk2MTk2&filename=&opi=89354086" },
    @{ name = "photos.html"; url = "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2RiOTRhMGU3OWNkNjQ3YjM4NjlmNzVjY2FmZmQxMmUyEgsSBxDP26LyuRUYAZIBIwoKcHJvamVjdF9pZBIVQhM1NjE3NDc5MDc0ODE4MDk2MTk2&filename=&opi=89354086" }
)

$dir = "src/stitch_reference"
if (!(Test-Path -Path $dir)) {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
}

foreach ($file in $files) {
    $filePath = Join-Path -Path $dir -ChildPath $file.name
    Write-Host "Downloading $($file.name)..."
    try {
        Invoke-WebRequest -Uri $file.url -OutFile $filePath -ErrorAction Stop
        Write-Host "Downloaded $($file.name)"
    } catch {
        Write-Error "Failed to download $($file.name): $_"
    }
}
