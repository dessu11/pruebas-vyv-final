const http = require('node:http')
const items = new Map([[1,{id:1,nombre:"Cuaderno",precio:5000}]])
let next = 2
http.createServer(async (req,res)=>{
 const send=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data))}
 const m=req.url.match(/^\/productos(?:\/(\d+))?$/)
 if(!m)return send(404,{error:"Ruta desconocida"})
 const id=Number(m[1]), method=req.method
 if(m[1]&&!items.has(id))return send(404,{error:"Producto inexistente"})
 if(method==='GET')return send(200,id?items.get(id):[...items.values()])
 if(method==='DELETE'&&id){items.delete(id);return send(200,{eliminado:id})}
 if((method==='POST'&&!id)||(method==='PUT'&&id)){
 try{
 let raw=''
 for await(const part of req){raw+=part;if(raw.length>4096)return send(413,{error:"Contenido demasiado largo"})}
 const {nombre,precio}=JSON.parse(raw)
 if(typeof nombre!=='string'||!nombre.trim()||!Number.isFinite(precio)||precio<=0)throw Error()
 const item={id:id||next++,nombre,precio}
 items.set(item.id,item)
 return send(id?200:201,item)
 }catch{return send(400,{error:"Se requiere nombre y precio positivo"})}
 }
 send(405,{error:"Método no permitido"})
}).listen(3035,'127.0.0.1',()=>console.log('http://127.0.0.1:3035/productos'))
