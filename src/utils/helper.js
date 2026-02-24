
async function sendRefreshTokenCookies(res,token){
    const cookieOption={
        httpOnly:true,
        secure:process.env.COOKIE_SECURE == 'true',
        samSite:process.env.COOKIE_SAMESITE || 'lax',
        maxAge:1000 * 60 * 3      //3m
    }

     res.cookie('refreshToken',token,cookieOption);

}

export default sendRefreshTokenCookies;