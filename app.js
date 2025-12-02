// ====== Auth & Mini Social ======
if(window.location.pathname.endsWith('home.html')){
    if(!localStorage.getItem('currentUser')){
        window.location.href = 'index.html';
    }
}

function signup(){
    const username = document.getElementById('signupUsername').value.trim();
    const password = document.getElementById('signupPassword').value;
    if(!username || !password) return showMessage('Veuillez remplir tous les champs');
    let users = JSON.parse(localStorage.getItem('users')) || [];
    if(users.find(u => u.username === username)) return showMessage('Nom d’utilisateur déjà pris');
    users.push({username, password, profilePic: 'default-profile.png'});
    localStorage.setItem('users', JSON.stringify(users));
    showMessage('Inscription réussie ! Connectez-vous');
    document.getElementById('signupUsername').value = '';
    document.getElementById('signupPassword').value = '';
}

function login(){
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === username && u.password === password);
    if(user){
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location.href = 'home.html';
    } else showMessage('Nom d’utilisateur ou mot de passe incorrect');
}

function showMessage(msg){ document.getElementById('message').innerText = msg; }

// Logout & Edit profile
if(document.getElementById('logoutBtn')){
    document.getElementById('logoutBtn').addEventListener('click',()=>{
        localStorage.removeItem('currentUser');
        window.location.href='index.html';
    });
}
document.getElementById('editProfile')?.addEventListener('click',()=>{
    document.getElementById('profilePicInput').click();
});

// Posts logic
let posts = JSON.parse(localStorage.getItem('posts')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser'));
if(document.getElementById('profilePic')){
    const profilePicImg = document.getElementById('profilePic');
    profilePicImg.src = currentUser.profilePic || 'default-profile.png';
    document.getElementById('profilePicInput').addEventListener('change', function(e){
        const reader = new FileReader();
        reader.onload = function(){
            profilePicImg.src = reader.result;
            currentUser.profilePic = reader.result;
            let users = JSON.parse(localStorage.getItem('users'));
            users = users.map(u=>u.username===currentUser.username?currentUser:u);
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        };
        reader.readAsDataURL(e.target.files[0]);
    });
}

if(document.getElementById('postBtn')){
    const postsContainer = document.getElementById('postsContainer');
    document.getElementById('postBtn').addEventListener('click', function(){
        const text = document.getElementById('postText').value;
        const mediaInput = document.getElementById('postMedia');
        const newPost = {id:Date.now(),username:currentUser.username,text:text,media:'',likes:0,comments:[]};
        if(mediaInput.files[0]){
            const reader = new FileReader();
            reader.onload = function(){ newPost.media = reader.result; posts.unshift(newPost); localStorage.setItem('posts',JSON.stringify(posts)); renderPosts(); }
            reader.readAsDataURL(mediaInput.files[0]);
        } else { posts.unshift(newPost); localStorage.setItem('posts',JSON.stringify(posts)); renderPosts(); }
        document.getElementById('postText').value=''; mediaInput.value='';
    });

    function renderPosts(){
        postsContainer.innerHTML='';
        posts.forEach(post=>{
            const postDiv=document.createElement('div'); postDiv.classList.add('post');
            let mediaHtml=''; if(post.media){ mediaHtml = post.media.startsWith('data:video')?`<video controls src="${post.media}"></video>`:`<img src="${post.media}" alt="media">`; }
            const commentsHtml = post.comments.map(c=>`<div>- ${c}</div>`).join('');
            postDiv.innerHTML=`<p><strong>${post.username}</strong>: ${post.text}</p>${mediaHtml}<div><button onclick="likePost(${post.id})">👍 ${post.likes}</button><button onclick="commentPost(${post.id})">💬 Commenter</button></div><div class="comments">${commentsHtml}</div>`;
            postsContainer.appendChild(postDiv);
        });
    }

    window.likePost = function(id){ posts = posts.map(p=>{ if(p.id===id) p.likes++; return p; }); localStorage.setItem('posts',JSON.stringify(posts)); renderPosts(); }
    window.commentPost = function(id){ const comment = prompt('Votre commentaire :'); if(comment){ posts = posts.map(p=>{ if(p.id===id) p.comments.push(comment); return p; }); localStorage.setItem('posts',JSON.stringify(posts)); renderPosts(); } }
    renderPosts();
}