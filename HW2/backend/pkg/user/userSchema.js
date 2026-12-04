const bcrypt = require("bcryptjs");
const mongoose = require ("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true, // ne mozat da bidat dva korisnika so istiot email
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ["admin", "user"],
        default: "user", // sekoj nov korisnik e "user", admin se pravi racno vo atlas
    },
});

// Pred da se zacuva noviot user vo databazata - ja hashirame lozinkata
// VAZNO: ova mora da bide PRED mongoose.model(...)inaku nema da se izvrsi

userSchema.pre("save", async function(){
    // this = dokumentot (userot) koj se zacuvuva
    if(!this.isModified("password")) return;

    // "1234" -> "$2b$12$kp...(dolg nerazbirliv tekst)"
    this.password = await bcrypt.hash(this.password, 12);
});

const User =mongoose.model("User", userSchema);

const create = async(data) => {
    const newUser = new User(data);
    return await newUser.save();
};

const getByEmail = async(email) => {
    return await User.findOne({ email: email.toLowerCase() });
};

const getAll = async () => {
    return await User.find().select("-password"); // lozinkata nikogas ne ja vrakame
};

module.exports = {
    create,
    getByEmail,
    getAll,
}