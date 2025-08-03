import axios from 'axios'
import express, {Request,Response} from 'express'
import { createClient } from "redis";

const app = express()
const PORT  = 3000
const baseURL = "https://api.weatherapi.com/v1/current.json"
const API_KEY =" 8f9dfe465f1e474ca05174504240303"
app.use(express.json())

app.post("/", async (req:Request,res:Response) =>{
   
    const city = req.body.city;
    const client = await createClient()
    .on("error", (err) => console.log("Redis Client Error", err))
    .connect();
    if(await client.exists(city)){
        const temperature = await client.get(city)
        res.send(temperature)
        return
    }
    const result = await axios.get(`${baseURL}?key=${API_KEY}&q=${city}&aqi=no`);
    
    const temperature = result.data.current.temp_c
    await client.set(city, temperature);
    res.send(temperature);
})

app.listen(PORT, () =>{
    console.log(`Server listening on port ${PORT}`)
}) 