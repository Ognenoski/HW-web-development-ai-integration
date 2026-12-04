const { getAll } = require("../pkg/user/userSchema");

// GET api/api/user - samo ADMIN gi gleda site korisnici
// Primer za Role Based Acess Control -> RBAC
exports.getUsers = async( req, res ) => {
    try{
        // req.auth - go polni express-jwt so podatocite od tokenot (payloadot)
        if(req.auth.role !== "admin"){
            return res.status(403).json({ error: "FOrbidden - samo admin ima pristap!"});
        }

        const users = await getAll();
        return res.status(200).json(users);

    }catch(err){
        return res.status(500).json({ error: err.message });
    }
}