import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/apiError.js';


export default function authenticate(req,res,next){
    const authHeader=req.headers['authorization']
    const token =authHeader && authHeader.split(" ")[1];
      jwt.verify(token,process.env.ACCESS_TOKEN_SECRET,(err,payload)=>{
        if(err) return new ApiError(401,'Access Token Requiresd or expired');
        req.user={id:payload.userId}
      })
      
      next();
}