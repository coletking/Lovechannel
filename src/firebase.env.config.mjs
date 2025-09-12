import fs from 'fs-extra';
const argv = process.argv;

// Determine the environment
let env = 'dev'; // Default environment
if (argv.indexOf('-p') >= 0) {
    env = 'prod';
} else if (argv.indexOf('-s') >= 0) {
    env = 'staging';
}

// Set the source and destination paths based on the environment
const sourcePath = `./src/configFile/firebase.${env === 'prod' ? 'prodMain' : env === 'staging' ? 'stagingMain' : 'devMain'}.ts`;
const destPath = `./src/firebase.ts`;

// Read the content from the source file and write it to the destination file
const content = fs.readFileSync(sourcePath).toString();
fs.writeFileSync(destPath, content);
