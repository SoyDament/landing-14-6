const fs = require('fs');
const https = require('https');
const path = require('path');

const files = [
    { name: 'login.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzMzMGFiMGJkYTdkMTQ3MWJiY2YzODdkYTRkNTNlYjgyEgsSBxDP26LyuRUYAZIBIwoKcHJvamVjdF9pZBIVQhM1NjE3NDc5MDc0ODE4MDk2MTk2&filename=&opi=89354086' },
    { name: 'home.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzY4NWZhMDhiNGQ3NjRhMjU5OGY2Y2FjNWUxODA4OTM4EgsSBxDP26LyuRUYAZIBIwoKcHJvamVjdF9pZBIVQhM1NjE3NDc5MDc0ODE4MDk2MTk2&filename=&opi=89354086' },
    { name: 'music.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzQwYzNiYTQwMjU0ZjRkMWU5ZWIxNTNlMzQ2ZDRhOGFhEgsSBxDP26LyuRUYAZIBIwoKcHJvamVjdF9pZBIVQhM1NjE3NDc5MDc0ODE4MDk2MTk2&filename=&opi=89354086' },
    { name: 'wall.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzI1MzkzMzAwMWJmZDRkNmU5YTFlM2QxYTcyMDdmNDkwEgsSBxDP26LyuRUYAZIBIwoKcHJvamVjdF9pZBIVQhM1NjE3NDc5MDc0ODE4MDk2MTk2&filename=&opi=89354086' },
    { name: 'photos.html', url: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2RiOTRhMGU3OWNkNjQ3YjM4NjlmNzVjY2FmZmQxMmUyEgsSBxDP26LyuRUYAZIBIwoKcHJvamVjdF9pZBIVQhM1NjE3NDc5MDc0ODE4MDk2MTk2&filename=&opi=89354086' }
];

const dir = 'src/stitch_reference';
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
}

files.forEach(file => {
    const filePath = path.join(dir, file.name);
    const fileStream = fs.createWriteStream(filePath);
    https.get(file.url, (response) => {
        response.pipe(fileStream);
        fileStream.on('finish', () => {
            fileStream.close();
            console.log(`Downloaded ${file.name}`);
        });
    }).on('error', (err) => {
        fs.unlink(filePath, () => { }); // Delete the file async. (But we don't check the result) - fixed syntax
        console.error(`Error downloading ${file.name}: ${err.message}`);
    });
});
