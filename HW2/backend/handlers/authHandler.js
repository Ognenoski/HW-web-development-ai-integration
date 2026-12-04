const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { create, getByEmail } = require("../pkg/user/userSchema");

// POST /api/auth/signup - registracija na nov korisnik
exports.signup = async( req, res) => {
    try{

        // "role" NAMERNO ne go zemame od req.body - inaku sekoj bi mozel da se registrira kako admin
        const { name, email, password} = req.body;

        if(!name || !email || !password){
            return res.status(400).json  ({ error: "Name, email i password se zadolzitelni!"});
        }

        const exist = await getByEmail(email);

        if(exist){
            return res.status(400).json({ error: "korisnik so ovoj email vekje postoi!"});
        }

        const newUser = await create({ name, email, password});

        return res.status(201).json({
            status: "success",
            data: {
                //lozinkata (duri i hashirana) ne ja vrakjame nazad
                user: {
                    id: newUser._id,
                    name: newUser.name,
                    email: newUser.email,
                    role: newUser.role,
                },
            },
        });

    }catch(err){
        return res.status(500).json( { error: err.message });
    }
}

exports.login = async( req, res) => {
    try{

        const { email, password } = req.body;

        if (!email || !password){
            return res.status(400).json( { error: "Vnesete Email i password!"});
        }

        const user = await getByEmail(email);

        // 1. password = "1234" (od korisnikot)
        // 2. user.password - "$2b$12$..." ( hashirana pri signup vrednost )
        // 3. bcrypt.compare go hashira "1234"  i gi sporeduva -> true / false
        const isPasswordValid = user && (await bcrypt.compare(password, user.password));

        //ista poraka i za pogresen email i za pogresna lozinka - ne mu kazuvame na napagacot
        //koe e pogresno
        if(!isPasswordValid){
            return res.status(401).json({ error: "Pogresen email ili password!"});
        }

        const token = jwt.sign(
            //payload - podatoci vo tokenot (NIKOGAS lozinkata!)
            {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            // secret - so nego se "potpisuva" tokenot
            process.env.JWT_SECRET,
            // TTL - Time to live ( kolku vreme vazi tokenot)
            { expiresIn: process.env.JWT_EXPIRES }
        );

        return res.status(200).json({ status: "success", token });

    } catch(err){
        return res.status(500).json({ error: err.message});
    }
    
}