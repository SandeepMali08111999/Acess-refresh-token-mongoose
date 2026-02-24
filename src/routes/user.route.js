import express from'express';
import { login, logout, refresh, registerUser } from '../controllers/auth.controller.js';

const router=express.Router();

router.route('/register').post(registerUser)
router.route('/login').post(login)
router.route('/refresh').post(refresh)
router.route('/logout').post(logout)

export default router