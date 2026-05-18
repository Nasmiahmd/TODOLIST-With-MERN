// Using Express
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
// Create an instance of Express as app
const app = express();

app.use(cors())

// Define a Route EXAMPLE
// app.get('/', (req, res) => {
//     res.send("Hello World!");
// });

// Middleware
app.use(express.json());

//  MongoDB connect



// Creating Schema
const todoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: String
}, {timestamps: true})

// Creating a Model
const todomodel = mongoose.model('Todo', todoSchema);


// Sample in-memory storage for todo items
// const todos = [];


// Create a new todo item - API
app.post('/todo', async(req, res) => {
    console.log(req.body);
    const {title, description} = req.body
    console.log(req.body);
    // const newTodo = {
    //     id:  todos.length + 1,
    //     title,
    //     description
    // };
    // todos.push(newTodo);
    // console.log(todos);
    // res.status(201).json(newTodo);
    try {
    const newTodo = new todomodel({title, description})
    await newTodo.save();
    res.status(201).json(newTodo)
    } catch (error) {
        console.log(error.message);
        res.status(500).json({message: error.message});
    }
    
});

// Get Todos
app.get("/todo", async(req, res) => {
    try {
        
        const todos = await todomodel.find().sort({createdAt: -1});
        res.status(200).json(todos);
    } catch (error) {   
        console.log(error.message);
        res.status(500).json({message: error.message});
    }
})

app.get("/todo/:id", async(req, res) => {
    try {
        const id = req.params.id;
        const todoGet = await todomodel.findById(id);
        if(!todoGet) return res.status(404).json({message: "Todo not found"});
        
        res.status(200).json(todoGet);
    } catch (error) {
        console.log(error.message);
        res.status(500).json({message: error.message});
    }
})

// Update the todo
// app.put('/todo/:id', async(req, res) => {

//     try {
//         const {title, description} = req.body;
//         console.log("Received Body:", req.body);
//         const id = req.params.id;
//         const updatedTodo = await todomodel.findByIdAndUpdate(
//             id,
//             title, description,
//             {new: true}
//         )
//         console.log(req.body);

//         if(!updatedTodo) return res.status(404).json({message: "Todo not found"});

//         res.status(200).json(updatedTodo);

//     } catch (error) {
//         console.log(error.message);
//         res.status(500).json({message: error.message});
//     }
// })

app.put('/todo/:id', async(req, res) => {
    try {
        const {title, description} = req.body;
        const id = req.params.id;

        const updatedTodo = await todomodel.findByIdAndUpdate(id, {title, description});

        if(!updatedTodo) return res.status(404).json({message: "todo Not Found"});
        res.status(200).json(updatedTodo);
    } catch (error) {
        res.status(500).json(error.message);
    }
})

//Delete an Item
app.delete('/todo/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const todoDelete = await todomodel.findByIdAndDelete(id);
        if(!todoDelete) return res.status(404).json({message: "Todo not found"});
        res.status(200).json({message: "Todo deleted successfully"});
    } catch (error) {
        res.status(500).json(error.message);
        console.log(error.message);
    }


})


mongoose.connect('mongodb://localhost:27017/todo-mern')
.then(() => {
    console.log("DB Connected")
}).catch((error) => {
    console.log(error.message);
})

// Start the Server
const PORT = 8000;
app.listen(PORT, () => {
    console.log("Server Started with PORT: " + PORT);
});