const ProfessorEmeritus= require('../models/ProfessorEmeritus')

const getAllProfessorEmeritus=async(req,res)=>{

    try {
        const result=await ProfessorEmeritus.find({show:true});
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json("Error: " + error);
    }
}
const getByIdProfessorEmeritus=async(req,res)=>{

    try {
        const result=await ProfessorEmeritus.findById(req.params.id);
        res.status(200).json(result);
    } catch (error) {
        console.log(error);
        res.status(400).json("Error: " + error);
    }
}

const getByDeptProfessorEmeritus=async(req,res)=>{
    try {
        const result=await ProfessorEmeritus.find({show:true,department:req.params.dept}).sort('-rollNumber');
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json("Error: " + error);
    }
}

const addProfessorEmeritus=async(req,res)=>{
    const ProfessorEmeritus=new ProfessorEmeritus({...req.body,department:req.params.dept});

    try {
        const result=await ProfessorEmeritus.save();
        res.status(201).json(result)
    } catch (error) {
        res.status(400).json("Error: " + error);
        
    }
}

const deleteProfessorEmeritus=async(req,res)=>{
    try {
        const result=await ProfessorEmeritus.findByIdAndUpdate(req.params.id,{$set:{show:false}});
        res.status(200).json("ProfessorEmeritus deleted succesfully")
    } catch (error) {
        res.status(400).json("Error: " + error);
        
    }
}

const updateProfessorEmeritus=async(req,res)=>{
    try {
        const result=await ProfessorEmeritus.findByIdAndUpdate(req.params.id,req.body);
        res.status(200).json("ProfessorEmeritus updated succesfully")
    } catch (error) {
        res.status(400).json("Error: " + error);
        
    }
}

module.exports={getAllProfessorEmeritus,getByDeptProfessorEmeritus,getByIdProfessorEmeritus,updateProfessorEmeritus,deleteProfessorEmeritus,addProfessorEmeritus}
