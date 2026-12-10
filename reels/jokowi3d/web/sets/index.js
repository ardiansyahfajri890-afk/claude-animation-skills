// Registry of 3D sets: name -> module with build(ctx) -> { group?, update?(W, lf, f, S) }.  A shot selects one with `set:'palace'`.
// Each story part registers its own sets by exporting SETS_<part> (e.g. { office, stage }) — no need to edit this file.
import * as blank from './blank.js';
import * as palace from './palace.js';
import { SETS_A } from '../parts/story_a.js';
import { SETS_B1 } from '../parts/story_b1.js';
import { SETS_B2 } from '../parts/story_b2.js';
import { SETS_C } from '../parts/story_c.js';
export const SETS = { blank, palace, ...SETS_A, ...SETS_B1, ...SETS_B2, ...SETS_C };
