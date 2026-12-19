// Registry of 3D sets: name -> module with build(ctx) -> { group?, update?(W, lf, f, S) }.  A shot selects one with `set:'palace'`.
import * as blank from './blank.js';
import * as palace from './palace.js';
import { SETS_H } from '../parts/story_h.js';
export const SETS = { blank, palace, ...SETS_H };
