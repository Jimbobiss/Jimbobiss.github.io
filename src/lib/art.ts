/**
 * Generative contour art.
 *
 * Every piece is a "topographic map" of an imaginary landscape, built from
 * seeded noise and traced with marching squares. The same seed always draws
 * the same map, so each article gets a stable, unique cover from its slug.
 *
 * Runs both at build time (inline SVG, no client JS) and in the browser
 * (the homepage "shuffle" button).
 */

export interface ContourOptions {
	seed: string;
	width: number;
	height: number;
	/** Grid cell size in px. Smaller is smoother and heavier. */
	cell?: number;
	/** Number of contour levels. */
	levels?: number;
}

export interface ContourLine {
	d: string;
	/** Index into the levels, 0 = lowest. */
	level: number;
	/** True for the single highlighted level. */
	accent: boolean;
}

export interface ContourArt {
	width: number;
	height: number;
	lines: ContourLine[];
	/** Highest point of the landscape, marked with a crosshair. */
	summit: { x: number; y: number };
	/** Short hex code shown in captions. */
	code: string;
}

/* ---------- seeded randomness ---------- */

function hash(str: string): number {
	let h1 = 0xdeadbeef ^ str.length;
	let h2 = 0x41c6ce57 ^ str.length;
	for (let i = 0; i < str.length; i++) {
		const ch = str.charCodeAt(i);
		h1 = Math.imul(h1 ^ ch, 2654435761);
		h2 = Math.imul(h2 ^ ch, 1597334677);
	}
	h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
	return h1 >>> 0;
}

function mulberry32(seed: number): () => number {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/* ---------- value noise ---------- */

function makeNoise(rand: () => number) {
	const SIZE = 256;
	const values = new Float64Array(SIZE);
	const perm = new Uint8Array(SIZE * 2);
	for (let i = 0; i < SIZE; i++) {
		values[i] = rand();
		perm[i] = i;
	}
	for (let i = SIZE - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[perm[i], perm[j]] = [perm[j], perm[i]];
	}
	for (let i = 0; i < SIZE; i++) perm[i + SIZE] = perm[i];

	const lattice = (x: number, y: number) => values[perm[(x & 255) + perm[y & 255]]];
	const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

	const noise = (x: number, y: number) => {
		const xi = Math.floor(x);
		const yi = Math.floor(y);
		const u = fade(x - xi);
		const v = fade(y - yi);
		const a = lattice(xi, yi);
		const b = lattice(xi + 1, yi);
		const c = lattice(xi, yi + 1);
		const d = lattice(xi + 1, yi + 1);
		return a + u * (b - a) + v * (c - a) + u * v * (a - b - c + d);
	};

	return (x: number, y: number, octaves = 4) => {
		let sum = 0;
		let amp = 1;
		let freq = 1;
		let norm = 0;
		for (let o = 0; o < octaves; o++) {
			sum += amp * noise(x * freq, y * freq);
			norm += amp;
			amp *= 0.5;
			freq *= 2;
		}
		return sum / norm;
	};
}

/* ---------- marching squares ---------- */

// For each of the 16 corner cases, the pairs of cell edges a contour crosses.
// Edges: 0 = top, 1 = right, 2 = bottom, 3 = left.
const CASES: number[][][] = [
	[], [[3, 2]], [[2, 1]], [[3, 1]],
	[[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]],
	[[3, 0]], [[0, 2]], [[3, 2], [0, 1]], [[0, 1]],
	[[3, 1]], [[2, 1]], [[3, 2]], [],
];

const r1 = (n: number) => Math.round(n * 10) / 10;

export function generateContours(opts: ContourOptions): ContourArt {
	const { seed, width, height, cell = 10, levels = 11 } = opts;
	const seedNum = hash(seed);
	const rand = mulberry32(seedNum);
	const fbm = makeNoise(rand);

	const cols = Math.ceil(width / cell) + 1;
	const rows = Math.ceil(height / cell) + 1;

	// Landscape character, chosen by the seed.
	const scale = 0.6 + rand() * 0.9; // how many hills fit across
	const aspect = width / height;
	const peaks = Array.from({ length: 1 + Math.floor(rand() * 3) }, () => ({
		x: 0.15 + rand() * 0.7,
		y: 0.15 + rand() * 0.7,
		r: 0.18 + rand() * 0.25,
		h: 0.5 + rand() * 0.6,
	}));

	const field = new Float64Array(cols * rows);
	let min = Infinity;
	let max = -Infinity;
	let summitIdx = 0;
	for (let j = 0; j < rows; j++) {
		for (let i = 0; i < cols; i++) {
			const u = i / (cols - 1);
			const v = j / (rows - 1);
			let h = 0.8 * fbm(u * scale * aspect * 2, v * scale * 2, 3);
			for (const p of peaks) {
				const dx = (u - p.x) * aspect;
				const dy = v - p.y;
				h += p.h * Math.exp(-(dx * dx + dy * dy) / (2 * p.r * p.r));
			}
			const idx = j * cols + i;
			field[idx] = h;
			if (h < min) min = h;
			if (h > max) {
				max = h;
				summitIdx = idx;
			}
		}
	}

	const accentLevel = Math.floor(levels * (0.45 + rand() * 0.35));
	const lines: ContourLine[] = [];

	for (let l = 0; l < levels; l++) {
		const t = min + ((l + 1) / (levels + 1)) * (max - min);

		// Point where the contour crosses an edge; keyed so neighbouring cells agree.
		const edgePoint = (i: number, j: number, edge: number): [string, number, number] => {
			let i0 = i, j0 = j, i1 = i, j1 = j, key: string;
			if (edge === 0) { i1 = i + 1; key = `h${i},${j}`; }
			else if (edge === 2) { j0 = j1 = j + 1; i1 = i + 1; key = `h${i},${j + 1}`; }
			else if (edge === 3) { j1 = j + 1; key = `v${i},${j}`; }
			else { i0 = i1 = i + 1; j1 = j + 1; key = `v${i + 1},${j}`; }
			const a = field[j0 * cols + i0];
			const b = field[j1 * cols + i1];
			const k = (t - a) / (b - a);
			return [key, (i0 + (i1 - i0) * k) * cell, (j0 + (j1 - j0) * k) * cell];
		};

		// Collect segments as an adjacency map between edge keys.
		const pts = new Map<string, [number, number]>();
		const adj = new Map<string, string[]>();
		const link = (a: string, b: string) => {
			(adj.get(a) ?? adj.set(a, []).get(a)!).push(b);
			(adj.get(b) ?? adj.set(b, []).get(b)!).push(a);
		};

		for (let j = 0; j < rows - 1; j++) {
			for (let i = 0; i < cols - 1; i++) {
				const tl = field[j * cols + i] > t ? 8 : 0;
				const tr = field[j * cols + i + 1] > t ? 4 : 0;
				const br = field[(j + 1) * cols + i + 1] > t ? 2 : 0;
				const bl = field[(j + 1) * cols + i] > t ? 1 : 0;
				let c = tl | tr | br | bl;
				// Saddles: the table assumes a high centre; swap when the centre is low.
				if (c === 5 || c === 10) {
					const centre =
						(field[j * cols + i] + field[j * cols + i + 1] +
							field[(j + 1) * cols + i] + field[(j + 1) * cols + i + 1]) / 4;
					if (centre <= t) c = c === 5 ? 10 : 5;
				}
				for (const [ea, eb] of CASES[c]) {
					const [ka, xa, ya] = edgePoint(i, j, ea);
					const [kb, xb, yb] = edgePoint(i, j, eb);
					pts.set(ka, [xa, ya]);
					pts.set(kb, [xb, yb]);
					link(ka, kb);
				}
			}
		}

		// Walk the adjacency map into polylines.
		const seen = new Set<string>();
		const walk = (start: string) => {
			const chain = [start];
			seen.add(start);
			let cur = start;
			for (;;) {
				const next = adj.get(cur)!.find((n) => !seen.has(n));
				if (!next) break;
				seen.add(next);
				chain.push(next);
				cur = next;
			}
			return chain;
		};

		// Open lines (touching the border) start at an end; the rest are loops.
		const starts = [...adj.keys()].sort((a, b) => adj.get(a)!.length - adj.get(b)!.length);
		for (const s of starts) {
			if (seen.has(s)) continue;
			const chain = walk(s);
			if (chain.length < 3) continue;
			const closed = adj.get(chain[0])!.includes(chain[chain.length - 1]) && chain.length > 3;
			// Drop specks: tiny closed loops read as noise, not landscape.
			if (closed && chain.length < 8) continue;
			lines.push({ d: smoothPath(chain.map((k) => pts.get(k)!), closed), level: l, accent: l === accentLevel });
		}
	}

	return {
		width,
		height,
		lines,
		summit: { x: (summitIdx % cols) * cell, y: Math.floor(summitIdx / cols) * cell },
		code: seedCode(seed),
	};
}

/** The short code shown in captions for a given seed. */
export function seedCode(seed: string): string {
	return hash(seed).toString(16).padStart(8, '0').slice(0, 6);
}

/** Quadratic curves through segment midpoints: smooth, and cheap to describe. */
function smoothPath(p: [number, number][], closed: boolean): string {
	if (p.length < 3) return '';
	const mid = (a: [number, number], b: [number, number]) => [r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2)];
	let d: string;
	if (closed) {
		const m0 = mid(p[p.length - 1], p[0]);
		d = `M${m0[0]} ${m0[1]}`;
		for (let i = 0; i < p.length; i++) {
			const m = mid(p[i], p[(i + 1) % p.length]);
			d += `Q${r1(p[i][0])} ${r1(p[i][1])} ${m[0]} ${m[1]}`;
		}
		return d + 'Z';
	}
	d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
	for (let i = 1; i < p.length - 1; i++) {
		const m = mid(p[i], p[i + 1]);
		d += `Q${r1(p[i][0])} ${r1(p[i][1])} ${m[0]} ${m[1]}`;
	}
	const last = p[p.length - 1];
	return d + `L${r1(last[0])} ${r1(last[1])}`;
}

/** Render to an SVG body (no outer <svg>), styled by CSS classes. */
export function renderContours(art: ContourArt, { marker = true } = {}): string {
	const paths = art.lines
		// pathLength="1" lets CSS "draw" every line with one dash rule; --l staggers levels.
		.map(
			(l) =>
				`<path class="${l.accent ? 'c-accent' : l.level % 4 === 3 ? 'c-major' : 'c-minor'}" style="--l:${l.level}" pathLength="1" d="${l.d}"/>`,
		)
		.join('');
	const { x, y } = art.summit;
	const m = marker
		? `<g class="c-marker" transform="translate(${x} ${y})"><circle r="6"/><path d="M-14 0H-9M9 0H14M0 -14V-9M0 9V14"/></g>`
		: '';
	return paths + m;
}
