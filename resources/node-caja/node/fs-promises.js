import { promises } from './fs.js';

export const { readFile, writeFile, appendFile, stat, readdir, unlink, mkdir, access } = promises;
export default promises;
