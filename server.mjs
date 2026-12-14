import http from 'node:http';
import fs from 'node:fs/promises';
const root=new URL('./',import.meta.url);
const files={'/':'index.html','/index.html':'index.html','/app.js':'app.js','/model.mjs':'model.mjs','/styles.css':'styles.css'};
const types={'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','mjs':'text/javascript; charset=utf-8','css':'text/css; charset=utf-8'};
http.createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  const file=files[new URL(req.url,'http://localhost').pathname];
  if(!file){res.writeHead(404);res.end('Halaman tidak ditemukan.');return;}
  try{const data=await fs.readFile(new URL(file,root));res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);}
  catch{res.writeHead(500);res.end('Berkas website tidak dapat dibaca.');}
}).listen(Number(process.env.PORT||4174),'127.0.0.1',function(){console.log('PRD Only: http://127.0.0.1:'+this.address().port);});
