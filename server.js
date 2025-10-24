import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const pkgDef = protoLoader.loadSync('geometry.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true
});
const proto = grpc.loadPackageDefinition(pkgDef);

// << penting: langsung ambil dari top-level
const GeometryService = proto.GeometryService;

const server = new grpc.Server();
server.addService(GeometryService.service, {
  HitungPersegi: (call, cb) => cb(null, { luas: (call.request.sisi ?? 0) ** 2 }),
  HitungPersegiPanjang: (call, cb) => {
    const { panjang, lebar } = call.request;
    cb(null, { luas: (panjang ?? 0) * (lebar ?? 0) });
  },
  HitungSegitiga: (call, cb) => {
    const { alas, tinggi } = call.request;
    cb(null, { luas: 0.5 * (alas ?? 0) * (tinggi ?? 0) });
  },
  HitungLingkaran: (call, cb) => {
    const { jariJari } = call.request;
    cb(null, { luas: Math.PI * (jariJari ?? 0) ** 2 });
  },
});

server.bindAsync('127.0.0.1:50051', grpc.ServerCredentials.createInsecure(), () => {
  console.log('gRPC server di :50051');
  server.start();
});
