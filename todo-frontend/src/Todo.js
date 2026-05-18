import React, { useEffect, useState } from 'react'

const Todo = () => {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [todo, setTodo] = useState([]);
    const [error, setError] = useState('');
    const [message, setMessage] = useState("");
    const [editId, setEditId] = useState(-1);
    const [editTitle, setEditTitle] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const apiUrl = "http://localhost:8000";


    const handleSubmit = () => {
        setError('');
        if (title.trim() !== "" && description.trim() !== "") {
            fetch(apiUrl + '/todo', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ title, description })
            }).then((res) => {
                if (res.ok) {
                    return res.json();
                }
                throw new Error("Failed to Create");
            }).then((newTodoItem) => {
                setTodo([newTodoItem, ...todo]);
                setMessage("Item added successfully");
                setTimeout(() => {
                    setMessage("")
                }, 3000)
                setTitle('');
                setDescription('');
            }).catch((e) => {
                setError("unable to create todo item");
                console.log(e)
            })
        }
    }

    useEffect(() => {
        getItems();
    }, [])

    const getItems = () => {
        fetch(apiUrl + '/todo')
            .then((res) => res.json())
            .then((res) => setTodo(res));
    }

    const handleEdit = (item) => {
        setEditId(item._id);
        setEditTitle(item.title)
        setEditDescription(item.description);
        
    }

    const handleUpdate = () => {
        setError('');
        if (editTitle.trim() !== "" && editDescription.trim() !== "") {
            fetch(apiUrl + '/todo/'+ editId, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ title: editTitle, description: editDescription })
            }).then((res) => {
                if (res.ok) {
                    const updatedTodos = todo.map((item) => {
                        if(item._id == editId){
                            item.title = editTitle;
                            item.description = editDescription;
                        }
                        return item;
                    })
                    setTodo(updatedTodos);
                    setMessage("Item updated successfully");
                    setTimeout(() => {
                        setMessage("")
                    }, 3000);
                    setEditId(-1);
                }
            }).catch((e) => {
                setError("unable to update todo item");
                console.log(e)
            })
        }
    }

    const handleCancel = () => {
        setEditId(-1);
    }

    const handleDelete = (id) => {
        if(window.confirm('Are you sure you want to delete this Todo?')){
            fetch(apiUrl + '/todo/' + id, {
                method: 'DELETE'
            }).then((res) => {
                if(res.ok){
                    const updatedTodo = todo.filter((item) => item._id !== id);
                    setTodo(updatedTodo);
                } else {
                    setError("Could not delete from database server.");
                }
                
            }).catch((e) => {
                console.log("Delete Error: ", e);
                setError("Unable to complete delete request");
            });
        }
        
    }
    return (
        <>
            <div className='row p-3 bg-success text-light text-center'>
                <h1>To-Do Project with MERN Stack</h1>
            </div>
            <div className='row pt-2'>
                <h3>Add Item</h3>
                {message && <p className='text-success'>{message}</p>}
                <div className='form-group d-flex gap-2'>
                    <input onChange={(e) => setTitle(e.target.value)} value={title} placeholder="Title" type='text' className='form-control' />
                    <input onChange={(e) => setDescription(e.target.value)} value={description} placeholder="Description" type='text' className='form-control' />
                    <button className='btn btn-dark' onClick={handleSubmit}>Submit</button>
                </div>
                {error && <p className='text-danger'>{error}</p>}
            </div>
            <div className='row mt-2'>
                <h3>Tasks</h3>
                <ul className='list-group'>
                    {
                        todo.map((item, index) =>
                            <li key={item._id || index} className='list-group-item bg-info d-flex justify-content-between align-items-center my-2'>
                                { editId == -1 || editId !== item._id ? <div className='d-flex flex-column text-break' >
                                    <span className='fw-bold'>{item.title}</span>
                                    <span>{item.description}</span>
                                </div> : <div className='d-flex from-group gap-2' >
                                    <input placeholder='Title' className='form-control' type='text' onChange={(e) => setEditTitle(e.target.value)} value={editTitle}/>
                                    <input placeholder='Description' className='form-control' type='text' onChange={(e) => setEditDescription(e.target.value)} value={editDescription}/>
                                </div>}
                                <div className='d-flex gap-2'>
                                    {editId == -1 || editId !== item._id ? <button className='btn btn-warning' onClick={() => handleEdit(item)}>Edit</button> : <button className='btn btn-warning ms-2' onClick={handleUpdate}>Update</button>}
                                    {editId == -1 || editId !== item._id ? <button className='btn btn-danger' onClick={() => handleDelete(item._id)}>Delete</button> : <button className='btn btn-secondary' onClick={handleCancel}>Cancel</button>}
                                </div>
                            </li>
                        )
                    }

                </ul>

            </div>
        </>

    )
}

export default Todo