import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema=new mongoose.Schema({
    email:{
        type:String,
        required:true,
        unique:true,
        lowerCase:true
    },
    password:{
        type:String,
        required:true
    }
},{timestamps:true})

userSchema.methods.setPassword=async function (password){
  const salt=await bcrypt.genSalt(10);
  this.password=await bcrypt.hash(password,salt);
}

userSchema.methods.varifyPassword=async function (password){
  return bcrypt.compare(password,this.password)
}

const User= mongoose.model("User",userSchema);

export default User;