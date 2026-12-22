import {workerData,parentPort} from 'node:worker_threads'
const {render}=await import(workerData.module)
const output=[]
for(const route of workerData.routes) output.push(await render(route))
parentPort.postMessage(output)

