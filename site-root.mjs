import {existsSync} from 'node:fs';

// The GitHub Pages repository serves docs/. The hosted build serves dist/.
export const siteRoot=existsSync('docs/index.html')?'docs':'dist';
