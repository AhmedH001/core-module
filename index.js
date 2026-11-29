const p = require('./part1');

console.log('1:', p.getCurrentFileInfo());
console.log('2:', p.getFileName('/user/files/report.pdf'));
console.log('3:', p.buildPathFromObject({ dir: '/folder', name: 'app', ext: '.js' }));
console.log('4:', p.getExtension('/docs/readme.md'));
console.log('5:', p.getNameAndExt('/home/app/main.js'));
console.log('6:', p.isAbsolutePath('/home/user/file.txt'));
console.log('7:', p.joinSegments('src', 'components', 'App.js'));
console.log('8:', p.resolveToAbsolute('./index.js'));
console.log('9:', p.joinTwoPaths('/folder1', 'folder2/file.txt'));
p.emitter.emit('start');
p.emitLogin('Ahmed');
console.log('16:', p.pathExists('./users.json'));
console.log('17:', p.getOSInfo());
