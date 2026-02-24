import mongoose from 'mongoose'

const refreshTokenSchema=new mongoose.Schema({
    token:{
        type:String,
        required:true,
        unique:true
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    userAgent:{
        type:String
    },
    ip:{
        type:String
    },
    revoked:{
        type:Boolean,
        default:false
    },
    replaceByToken:{
        type:String,
        default:null
    },
    expireAt:{
        type:Date,
        required:true
    }
},{timestamps:true})

refreshTokenSchema.virtual('isExpired').get(function(){
    return Date.now() >= this.expireAt
})  //check token expire

refreshTokenSchema.virtual('isActive').get(function(){
   return  !this.revoked && !this.isExpired                    //is token is active
})

const RefreshToken=mongoose.model('RefreshToken',refreshTokenSchema);

export default RefreshToken;