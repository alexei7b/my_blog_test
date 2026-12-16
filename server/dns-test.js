import dns from 'node:dns';

dns.setServers(['8.8.8.8']);

dns.resolveSrv(
    '_mongodb._tcp.cluster0.ermnwwu.mongodb.net',
    (err, records) =>{
        if(err){
            console.log('DNS error', err);
            return;
        }

        console.log('DNS OK: '. records);
    }
)