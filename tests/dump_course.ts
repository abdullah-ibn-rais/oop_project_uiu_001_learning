/* Prints the parsed course as JSON for tests/verify_course.py */
import fs from 'node:fs';
import path from 'node:path';
import {parseCourse} from '../src/build/course.ts';

const dir = path.resolve(import.meta.dirname, '../course');
const parts = parseCourse(fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')));
process.stdout.write(JSON.stringify(parts));
