import {parts,coll,misc} from './house.mjs'
import fs from 'fs'
let raw=parts.map(p=>p.slice(0,6).join(' ')).join('\n')
fs.writeFileSync('objs',raw)
console.log(parts.length,coll.length,misc.length,[...new Set(parts.concat(misc.map(a=>[0,0,0,0,0,0,a[0]])).map(p=>p[6]))])
let extras=coll.filter(c=>!parts.some(p=>c.every((v,i)=>v===p[i]))).concat([[-3.54,.086,1.7,1.88,.17,.176],[6.43,-.531,4.29,.62,.98,.62],[6.7,-.43,12.25,4,1.15,1.82],[-.18,.24,5.05,.44,.47,1.36]])
fs.appendFileSync('objs','\n'+extras.map(a=>a.join(' ')).join('\n'))
