import { token } from "morgan";
import { asyncWrapper } from "../middlewares/asyncHandler.js";
import User from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiRes } from "../utils/apiRes.js";
import sendRefreshTokenCookies from "../utils/helper.js";
import { createRefreshToken, signAccessToken, varifyRefreshToken } from "../utils/tokens.js";
import RefreshToken from "../models/refreshToken.js";

export const registerUser=asyncWrapper(async(req,res)=>{
     const{email,password}=req.body;
     if(!email || !password) throw new ApiError(409,'email or password is required');

     const exist=await User.findOne({email});
     if(exist) res.status(409).json(new ApiRes(409,'user already exists'));

     const user =new User({email})
      await user.setPassword(password);
      await user.save();
      res.status(201).json(new ApiRes(200,user,'user registered successfully'))
})

export const login=asyncWrapper(async(req,res)=>{
    const{email,password}=req.body;
    const ip=req.ip;
    const userAgent=req.get('User-Agent') ||'unknown'
    const user=await User.findOne({email});
    if(!user) throw new ApiError(400,'invalid creadentials');

    const valid= await user.varifyPassword(password)
    if(!valid) throw new ApiError(400,'invalid creadentials');

     const AccessToken=await signAccessToken({userId:user._id})
     const{token:refreshToken}=await createRefreshToken({userId:user._id,ip,userAgent});
    
     await sendRefreshTokenCookies(res,refreshToken);

     res.status(200).json(new ApiRes(200,{AccessToken,expiresIn:process.env.ACCESS_TOKEN_EXPIRY}))
})

export const refresh=asyncWrapper(async(req,res)=>{
      const refreshTokenFromCookie=req.cookies?.refreshToken;
     const refreshTokenFromBody=req.body?.refreshToken;

      const token=refreshTokenFromCookie || refreshTokenFromBody
      if(!token) throw new ApiError(401,"refresh token require");

      let payload=await varifyRefreshToken(token)
      if(!payload){
          throw new ApiError(403,"invalid refresh token");
      }
      const stored=await RefreshToken.findOne({token}).populate('user')
      if(!stored || !stored.isActive){
        throw new ApiError(403,'refresh token revocked or expired');
      }

      stored.revoked=true;
      const{ token:newRefreshToken,doc:newdoc}= await createRefreshToken({userId:stored.user._id,ip:req.ip,userAgent:req.get("User-Agent")})

      stored.replaceByToken=newRefreshToken;
      await stored.save();
      
      const newAccessToken=await signAccessToken({userId:stored.user._id});

      await sendRefreshTokenCookies(res,newRefreshToken);

      res.status(200).json(new ApiRes(200,{accessToken:newAccessToken,expiresIn:process.env.ACCESS_TOKEN_EXPIRY},'token created'))
})

export const logout=asyncWrapper(async(req,res)=>{

     const refreshTokenFromCookie=req.cookies?.refreshToken;
     const refreshTokenFromBody=req.body?.refreshToken

     const token=refreshTokenFromBody || refreshTokenFromCookie
     if(token){
          await RefreshToken.findOneAndUpdate({token},{revoked:true})
     }
      
     res.clearCookie('refreshToken', {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === 'true',
  sameSite: process.env.COOKIE_SAMESITE || 'lax'
});


     res.status(200).json( new ApiRes(200,null,'Logout successfully'));
})