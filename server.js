import dotenv from 'dotenv';
dotenv.config({
    path:'./.env'
})
import express from 'express';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { connectDB } from './src/db/database.js';
import { globalErrorHandler } from './src/utils/globalErrorHandler.js';
import router from './src/routes/user.route.js';
import authenticate from './src/middlewares/authenticate.js';

const app=express()

const port =process.env.PORT || 6000;

const limiter=rateLimit({
    windowMs:2*60*1000,
    max:5,
    message:'server getting too much request for same ip'
})

app.use(limiter);
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended:true}));
app.use(helmet());
app.use(morgan('dev'));



app.use('/api/auth',router);

app.get('/api/protected',authenticate,(req,res)=>{
    res.json({message:'this is protected route',user:req.user.id})
});

app.use(globalErrorHandler);

(
   async function(){
    try {
        await connectDB();
        app.listen(port,()=>{
            console.log(`server listening on port ${port}`)
        })
    } catch (error) {
        console.error(error)
        process.exit(1)
    }
   }
)()