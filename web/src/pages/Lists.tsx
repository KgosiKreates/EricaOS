// import '../styles/Lists.css'
// import '../styles/card.css'
// import api from '../api/api';
// import { useRef, useEffect, useState } from "react";

// import { Link, useNavigate, useOutletContext } from 'react-router-dom';
// import { TbPlaylistX } from "react-icons/tb";
// import { FaPlus } from "react-icons/fa6";
// import { FaCheck } from "react-icons/fa";
// import { IoMdAdd } from "react-icons/io";
// import { IoCloseSharp } from "react-icons/io5";
// import Modal from '../components/EricaUI/Modal'

// import { SlOptionsVertical } from "react-icons/sl";
// import { BiSolidTrashAlt } from "react-icons/bi";
// import { PiUsersThreeFill } from "react-icons/pi";
// import { MdOutlineEditNote, MdCancelPresentation } from "react-icons/md";
// import Card from '../components/EricaUI/Card';

// function Lists () {

//     const mainRef = useRef<HTMLElement>(null);
//     const cardActionRef = useRef()
//     const date = new Date();
    
//     const [lists, setLists] = useState([])
//     const { setActiveScene } = useOutletContext();

//     const [editingItemId, setEditingItemId] = useState(null);
//     const [editingList, setEditingList] = useState(null);
//     const [refactoredListItem, setRefactoredListItem] = useState({
//         id: null,
//         name: "",
//     });

//     const [openMenuId, setOpenMenuId] = useState(null);
//     const [newListItems, setNewListItems] = useState([])
//     const [newListItem, setNewListItem] = useState('')
//     const [title, setTitle] = useState("");
//     const [description, setDescription] = useState("");
//     const [ordered, setOrdered] = useState(false);

//     const [editTitle, setEditTitle] = useState("");
//     const [editDescription, setEditDescription] = useState("");
//     const [editOrdered, setEditOrdered] = useState(false);
    
//     const [loading, setLoading] = useState(false);
//     const [createListModalOpen, setCreateListModalOpen] = useState(false)
//     const [editListModalOpen, setEditListModalOpen] = useState(false)
    
//     const list_choices = [
//         { dataTitle: 'unordered', displayTitle: 'Bullet List' },
//         { dataTitle: 'ordered', displayTitle: 'Ordered List' },
//         { dataTitle: 'checklist', displayTitle: 'Checklist' },
//     ]
    
//     const [activeChoice, setActiveChoice] = useState(list_choices[0].dataTitle)
    
//     const navigate = useNavigate()

//     useEffect(() => {
//         document.title = "EricaOS - Your Lists";
//         const parentElement = mainRef.current?.parentElement;

//         if (parentElement) {
//             parentElement.classList = ''
//             parentElement.id = 'lists';
//         }

//         setActiveScene('lists')
//     }, []);

//     const fetchData = async () => {
//         setLists([])
//         const res = await api.get("/lists/");
//         setLists(res.data);
//         console.log(lists)
//     };

//     useEffect(() => {
//         fetchData();
//     }, []);

//     const submitList = async (e) => {
//         e.preventDefault();

//         if (!title.trim()) return;

//         setLoading(true);

//         try {

//             console.log(`sending request with ${activeChoice} list`)
//             const res = await api.post("/lists/create/", {
//                 title,
//                 description,
//                 ordered: activeChoice === 'ordered',
//                 checklist: activeChoice === 'checklist',
//                 items_input: newListItems
//             });
            
//             setLists(prev => [res.data, ...prev]);
//             toast.success("List created!")
            
//             clearListModal();
//             navigate('/dashboard/lists')

//         } catch (err) {
//             console.error(err);

//             if (err.code == "ERR_NETWORK") {
//                 toast.error(err.message)
//             } else {
//                 toast.error("Failed to create list");
//             }
//         } finally {
//             setLoading(false);
//         }
//     };

//     const addListItem = () => {
//         const value = newListItem.trim();
//         if (!value) return;

//         setNewListItems(prev => [
//             ...prev,
//             { name: value }
//         ]);

//         setNewListItem("");
//     };

//     const clearListModal = () => {
//         setTitle("");
//         setDescription("");
//         setOrdered(false);
//         setActiveChoice(list_choices[0].dataTitle)
//         setNewListItems([])
//         setCreateListModalOpen(false)
//     }

//     const clearEditListModal = () => {
//         setEditTitle("");
//         setEditDescription("");
//         setEditOrdered(false);
//         setNewListItems([])
//         setEditListModalOpen(false)
//     }

//     const handleListItem = (item) => {
//         setEditingItemId(item.id);

//         setRefactoredListItem({
//             id: item.id,
//             name: item.name,
//         });
//     }

//     const handleListChange = (list) => {
//         setEditingList(list);
//         setEditListModalOpen(true)

//         setEditTitle(list.title)
//         setNewListItems(list.items)
//         setEditDescription(list.description)
//         // setEditOrdered(list.list_type)
//     }

//     const handleRefactorChange = (e) => {
//         setRefactoredListItem(prev => ({
//             ...prev,
//             name: e.target.value,
//         }));
//     };

//     const handleDelete = async (id) => {
//         try {
//             await api.delete(`/lists/${id}/`);
//             setLists(prev => prev.filter(l => l.id !== id));
//             toast.success("List Deleted")
//         } catch (err) {
//             console.error(err);
//             toast.error("Failed to delete List")
//         }
//     };

//     const toggleListOptions = (id) => {
//         setOpenMenuId(prev => (prev === id ? null : id));
//     };

//     const editListItem = async (listId) => {
//         const res = await api.patch(
//             `/lists/${listId}/items/${refactoredListItem.id}/`,
//             {
//                 name: refactoredListItem.name,
//             }
//         );

//         setRefactoredListItem("")
//         setEditingItemId("")
//         fetchData();
//     }

//     const setChoice = (choice) => {
//         console.log('setChoice called with:', JSON.stringify(choice));
//         setActiveChoice(choice);
//         activeChoice === 'ordered' ? setOrdered(true) : setOrdered(false)
//         // console.log(activeChoice)
//     }

//     return (<>
//         <header ref={mainRef}>
//             <h3 className="erica-site-heading">Lists</h3>
//             <div className="action-bar">
//                 <button
//                     onClick={() => setCreateListModalOpen(prev => !prev)}
//                     className='erica-site-btn primary'>
//                     <FaPlus />
//                 </button>
//             </div>
//         </header>
//         <div className={`main-content ${lists.length > 0 ? '' : 'empty'}`}>
//             {lists.length > 0 ? (
//                 <>
//                     {lists.map((listObj, index) => (
//                         <Card
//                             className={'erica-card list'}
//                             key={listObj.id}
//                             header={
//                                 <>
//                                     <div className="details">
//                                         <Link className="site-heading">
//                                             {listObj.title}
//                                         </Link>
//                                         <p className="erica-subtext">
//                                             {listObj.description}
//                                         </p>
//                                     </div>
//                                     <button
//                                         className="card-options-toggle"
//                                         onClick={() => toggleListOptions(listObj.id)}
//                                     >
//                                         <SlOptionsVertical />
//                                     </button>
//                                     <ul className={`list-options card-options ${openMenuId === listObj.id ? "open" : ""}`}>
//                                         <li
//                                             className="card-option"
//                                             onClick={() => handleListChange(listObj)}
//                                         >
//                                             <MdOutlineEditNote />
//                                             Edit
//                                         </li>
//                                         <li
//                                             className="card-option"
//                                             onClick={() => handleDelete(listObj.id)}
//                                         >
//                                             <BiSolidTrashAlt />
//                                             Delete
//                                         </li>
//                                         <li
//                                             className="card-option"
//                                         >
//                                             <PiUsersThreeFill />
//                                             Add Co-Authors
//                                         </li>
//                                         <li
//                                             className="card-option"
//                                             onClick={() => toggleListOptions(listObj.id)}
//                                         >
//                                             <MdCancelPresentation />
//                                             Cancel
//                                         </li>
//                                     </ul>
//                                 </>
//                             }

//                             body={
//                                 (listObj.items.length > 0 ? (
//                                     <ul className={`list-items ${listObj.ordered ? 'ordered' : ''} ${listObj.checklist ? 'checklist' : ''}`}>
//                                         {listObj.items.map((listItem) => (
//                                             <li
//                                                 className="list-item" key={listItem.id}
//                                             >
//                                                 {listObj.ordered && 
//                                                     <span>{`${listItem.order}.`}</span>
//                                                 }
//                                                 <p className="list-item-content" onClick={() => handleListItem(listItem)}>
//                                                     {listItem.name}
//                                                 </p>
//                                                 {listObj.checklist && 
//                                                     <input type="checkbox" name="completed" id="completed" />
//                                                 }
//                                             </li>
//                                         ))}
//                                         <li
//                                             className="list-item"
//                                             onClick={() => handleListChange(listObj)}
//                                         >
//                                             <FaPlus />
//                                         </li>
//                                     </ul>
//                                 ) : (
//                                     <div className="empty-container">
//                                         <h3 className='erica-site-heading'>Is an empty list good or bad?</h3>
//                                         <p className="site-p erica-subtext">
//                                             Once you add items to the list, they'll show up here.
//                                         </p>
//                                         <button
//                                             onClick={() => handleListChange(listObj)}
//                                             className='erica-site-btn primary'>
//                                             <FaPlus />
//                                         </button>
//                                     </div>
//                                 ))
//                             }

//                             actions={
//                                 listObj.items.some(item => item.id === editingItemId) && (
//                                     <div
//                                         className={`card-actions ${listObj.items.some(item => item.id === editingItemId) ? "" : "closed"}`}
//                                         id="modify-list-item"
//                                         ref={cardActionRef}
//                                     >
//                                         <input
//                                             type="text"
//                                             className='erica-input-field'
//                                             value={refactoredListItem.name}
//                                             placeholder='Rename this item...'
//                                             name="list-item-refactor"
//                                             id="list-item-refactor"
//                                             onChange={handleRefactorChange}
//                                         />
//                                         <div className="card-action-buttons">
//                                             <button
//                                                 className="erica-site-btn primary"
//                                                 id="confirm"
//                                                 onClick={() => editListItem(listObj.id)}
//                                             >
//                                                 <FaCheck />
//                                             </button>
//                                             <button className="erica-site-btn secondary" id="cancel" onClick={() => setEditingItemId(null)}>
//                                                 <IoCloseSharp />
//                                             </button>
//                                         </div>
//                                     </div>
//                                 )
//                             }
//                         />
//                     ))}
//                 </>
//             ) : (
//                 <div className="empty-container">
//                     <TbPlaylistX />
//                     <h1 className='site-heading'>The Secret Ingredient is... You</h1>
//                     <p className="site-p erica-subtext">
//                         Once you get to making one, it'll show up here.
//                     </p>
//                     <button
//                         onClick={() => setCreateListModalOpen(prev => !prev)}
//                         className='erica-site-btn primary'>
//                         Make a List
//                     </button>
//                 </div>
//             )}
//         </div>
//         {editListModalOpen && 
//             <Modal
//                 choices={list_choices}
//                 onChoiceChange={setChoice}
//                 body={
//                     <form className="erica-form">
//                         <input
//                             type="text"
//                             className='erica-title-field'
//                             placeholder="New list title..."
//                             value={editTitle}
//                             onChange={(e) => setEditTitle(e.target.value)}
//                                 />

//                         <div className="form-input">
//                             <textarea
//                             className='erica-textarea'
//                                 placeholder="Description (optional)"
//                                 value={editDescription}
//                                 onChange={(e) => setEditDescription(e.target.value)}
//                             />
//                         </div>

//                         <div className="add-list-items">
//                             <h3 className="erica-site-heading">List Items</h3>
//                             <div className="form-input">
//                                 <input
//                                     type="text"
//                                     className='erica-input-field'
//                                     placeholder="Item title"
//                                     value={newListItem}
//                                     onChange={(e) => setNewListItem(e.target.value)}
//                                     onKeyDown={(e) => {
//                                     if (e.key === "Enter") {
//                                         e.preventDefault();
//                                         addListItem()
//                                     }
//                                 }}
//                                 />
//                                 <button
//                                     type="button"
//                                     onClick={addListItem}
//                                     className="erica-site-btn primary list-item-inline"
//                                 >
//                                     <IoMdAdd />
//                                 </button>
//                             </div>
//                             {newListItems.length > 0 && (
//                                 <ul className={`list-items ${activeChoice === 'ordered' ? 'ordered' : ''}`}>
//                                     {newListItems.map((item, index) => (
//                                         <li key={index} className="modal-list-item">
//                                             {item.name}
//                                         </li>
//                                     ))}
//                                 </ul>
//                             )}
//                         </div>
//                     </form>
//                 }
//                 footer={
//                     <button
//                         type="submit"
//                         onClick={submitList}
//                         className="erica-site-btn primary submit"
//                         disabled={loading}
//                     >
//                         {loading ? "Editing..." : "Edit"}
//                     </button>
//                 }
//                 onClose={clearEditListModal}
//             />
//         }
//         {createListModalOpen &&
//             <Modal
//                 choices={list_choices}
//                 onChoiceChange={setChoice}
//                 modalId={'create-list'}
//                 body={
//                     <form className="erica-form">
//                         <input
//                             type="text"
//                             className='erica-title-field'
//                             placeholder="New list title..."
//                             value={title}
//                             onChange={(e) => setTitle(e.target.value)}
//                                 />

//                         <div className="form-input">
//                             <textarea
//                             className='erica-textarea'
//                                 placeholder="Description (optional)"
//                                 value={description}
//                                 onChange={(e) => setDescription(e.target.value)}
//                             />
//                         </div>

//                         <div className="add-list-items">
//                             <h3 className="erica-site-heading">List Items</h3>
//                             <div className="form-input">
//                                 <input
//                                     type="text"
//                                     className='erica-input-field'
//                                     placeholder="Item title"
//                                     value={newListItem}
//                                     onChange={(e) => setNewListItem(e.target.value)}
//                                     onKeyDown={(e) => {
//                                     if (e.key === "Enter") {
//                                         e.preventDefault();
//                                         addListItem()
//                                     }
//                                 }}
//                                 />
//                                 <button
//                                     type="button"
//                                     onClick={addListItem}
//                                     className="erica-site-btn primary list-item-inline"
//                                 >
//                                     <IoMdAdd />
//                                 </button>
//                             </div>
//                             {newListItems.length > 0 && (
//                                 <ul className={`modal-list-items ${activeChoice === 'ordered' ? 'ordered' : ''} ${activeChoice === 'checklist' ? 'checklist' : ''}`}>
//                                     {newListItems.map((item, index) => (
//                                         <li key={index} className="modal-list-item">
//                                             {activeChoice === 'ordered' && 
//                                                 <span>{index+1}.</span>
//                                             }
//                                             {item.name}
//                                         </li>
//                                     ))}
//                                 </ul>
//                             )}
//                         </div>
//                     </form>
//                 }
//                 footer={
//                     <button
//                         type="submit"
//                         onClick={submitList}
//                         className="erica-site-btn primary submit"
//                         disabled={loading}
//                     >
//                         {loading ? "Creating..." : "Create"}
//                     </button>
//                 }
//                 onClose={clearListModal}
//             />
//         }
//     </>)
// }

// export default Lists