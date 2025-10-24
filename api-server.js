import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
const app = express();
app.use(express.json());
function spawnWorker(bentuk, id, param) {
    return new Promise((resolve) => {
    const worker = new Worker(new URL('./worker.js', import.meta.url), {
    workerData: { id, bentuk, param }
    });
    worker.on('message', (msg) => resolve(msg));
    worker.on('error', (err) => resolve({ id, bentuk, error: err.message }));
    worker.on('exit', (code) => { if (code !== 0) {} });
    });
}
app.post('/geometry', async (req, res) => {
    const pPersegi   = req.body?.persegi ?? {};
    const pPPanjang  = req.body?.persegi_panjang ?? {};
    const pSegitiga  = req.body?.segitiga ?? {};
    const pLingkaran = req.body?.lingkaran ?? {};
    const tasks = [
    spawnWorker('persegi',          1, pPersegi),
    spawnWorker('persegi_panjang',  2, pPPanjang),
    spawnWorker('segitiga',         3, pSegitiga),
    spawnWorker('lingkaran',        4, pLingkaran),
    ];
    const results = await Promise.all(tasks);
    const dict = {};
    for (const r of results) {
    if (r.error) dict[r.bentuk] = { error: r.error };
    else dict[r.bentuk] = r.luas;
    }
    res.json({
    note: 'Hasil dari 4 worker (1: persegi, 2: persegi_panjang, 3: segitiga, 4: lingkaran)',
    results,   // detail per worker
    summary: dict
    });
});
app.listen(3000, (console.log('API Server di: 3000 (POST /geometry)')))