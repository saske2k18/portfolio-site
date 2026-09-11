const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const ffmpeg = process.env.FFMPEG_PATH || path.join(root, 'artifacts/video-runtime/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe');
const dataPath = path.join(root, 'database/projects.json');
const projects = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const output = path.join(root, 'uploads/web-previews');
fs.mkdirSync(output, { recursive: true });
for (const id of ['gothic-architecture-interactive-app', 'project-cobra-3d-pipeline']) {
  const project = projects.find(project => project.id === id);
  const original = project.editorial.demoOriginal || project.editorial.demo;
  const target = path.join(output, `${id}-720p.mp4`);
  if (!fs.existsSync(target)) {
    const result = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-i', path.join(root, original),
      '-vf', "scale='min(1280,iw)':-2", '-c:v', 'libx264', '-preset', 'medium', '-crf', '29',
      '-maxrate', '1400k', '-bufsize', '2800k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', target], { encoding: 'utf8' });
    if (result.status !== 0) throw new Error(result.stderr);
  }
  project.editorial.demoOriginal = original;
  project.editorial.demo = `/uploads/web-previews/${id}-720p.mp4`;
  project.editorial.demoBytes = fs.statSync(target).size;
  project.editorial.demoOriginalBytes = fs.statSync(path.join(root, original)).size;
  project.editorial.demoCaption = 'Видеодемонстрация · компактная версия 720p. Полное качество доступно отдельно.';
  console.log(`${id}: ${(project.editorial.demoBytes/1024/1024).toFixed(1)} MB preview`);
}
fs.writeFileSync(dataPath, JSON.stringify(projects, null, 2) + '\n');
