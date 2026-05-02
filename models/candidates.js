const mongoose = require('mongoose');
const candidateSchema = new mongoose.Schema({
    name: {
          type: String,
          requried: true
    },
    party: {
        type: String,
        required: true
    },
    age:{
        type: Number,
        requried: true
    },
    votes:[// arrays of voter object
        {
            voterId :{
                type: mongoose.Schema.Types.ObjectId,
                ref :'User',
                required: true
            },
            votedAt:{
                type: Date,
                default: Date.now()
            }
        }
    ],
    votecount:{
        type: Number,
        default: 0
    }
    

});
const Candidate = mongoose.model('Candidate',candidateSchema);
module.exports = Candidate;
