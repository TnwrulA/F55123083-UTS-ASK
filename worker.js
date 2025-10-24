import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
const pkgDef = protoLoader.loadSync('geometry.proto', { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true });
const proto = grpc.loadPackageDefinition(pkgDef);
const client = new proto.GeometryService('localhost:50051', grpc.credentials.createInsecure());
const { id, bentuk, param } = workerData;
function done(err, res) {
    if (err) parentPort.postMessage({ id, bentuk, error: err.message });
    else     parentPort.postMessage({ id, bentuk, luas: res.luas });
}
switch (bentuk) {
    case 'persegi':
    client.HitungPersegi({ sisi: param?.sisi }, done);
    break;
    case 'persegi_panjang':
    client.HitungPersegiPanjang({ panjang: param?.panjang, lebar: param?.lebar }, done);
    break;
    case 'segitiga':
    client.HitungSegitiga({ alas: param?.alas, tinggi: param?.tinggi }, done);
    break;
    case 'lingkaran':
    client.HitungLingkaran({ jariJari: param?.jariJari }, done);
    break;
 default:
    done (new Error('Bentuk tidak dikenali'))
}
