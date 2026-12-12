// let jwt = require("jsonwebtoken");

// function validateToken(req, resp, next) {
//     let fulltoken = req.headers["authorization"];
//     let ary = fulltoken.split(" ");



//     try {
//         let TokenValidObj = jwt.verify(ary[1], process.env.SEC_KEY);
//         console.log("********" + TokenValidObj);
//         if (TokenValidObj != null) {
//             const payload = jwt.decode(ary[1]);
//             console.log("*****" + payload + "******");

//             next();//send to controller
//             //resp.json({status:true,msg:"**Aauthorized",item:payload});
//         }
//         else
//             resp.json({ status: false, msg: "**Invalid Token" });
//     }
//     catch (err) {
//         resp.json({ status: false, msg: err.message });
//         return;
//     }

// }
// module.exports = { validateToken };



let jwt = require("jsonwebtoken");

function validateToken(req, resp, next) {

    // Client se token receive karna
    let fulltoken = req.headers["authorization"];

    if (!fulltoken) {
        return resp.status(401).json({
            status: false,
            msg: "Token Missing"
        });
    }

    // Bearer aur token ko separate karna
    let ary = fulltoken.split(" ");

    if (ary[0] !== "Bearer" || !ary[1]) {
        return resp.status(401).json({
            status: false,
            msg: "Invalid Token Format"
        });
    }

    try {

        // Verify JWT
        let TokenValidObj = jwt.verify(
            ary[1],
            process.env.SEC_KEY
        );

        console.log(TokenValidObj);

        // Decoded data ko request mein store karna
        req.user = TokenValidObj;

        // Next function call
        next();

    }
    catch (err) {
        return resp.status(401).json({
            status: false,
            msg: "Invalid or Expired Token"
        });
    }
}

module.exports = validateToken;
