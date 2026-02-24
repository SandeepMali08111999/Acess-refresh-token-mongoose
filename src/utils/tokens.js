import jwt from 'jsonwebtoken';
import RefreshToken from '../models/refreshToken.js';
import ms from 'ms';


async function signAccessToken(payload){
   return jwt.sign(payload,process.env.ACCESS_TOKEN_SECRET,{expiresIn:process.env.ACCESS_TOKEN_EXPIRY});
}

async function varifyAccessToken(token){
    return jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
}

async function signRefreshToken(payload){
   return jwt.sign(payload,process.env.REFRESH_TOKEN_SECRET,{expiresIn:process.env.REFRESH_TOKEN_EXPIRY});
}

async function varifyRefreshToken(token){
    return jwt.verify(token,process.env.REFRESH_TOKEN_SECRET)
}

async function createRefreshToken({userId,ip,userAgent}){

    const token= await signRefreshToken({userId});
    const expireAt=new Date(Date.now() + ms(process.env.REFRESH_TOKEN_EXPIRY));

    const doc=await RefreshToken.create({
        token,
        user:userId,
        userAgent,
        ip,
        expireAt,
    })
    return {token,doc};
}

export {signAccessToken,varifyAccessToken,createRefreshToken,varifyRefreshToken}