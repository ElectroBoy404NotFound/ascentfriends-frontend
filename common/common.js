const authprotocol = "http";
const authserverhost = "localhost:8081";
const contentprotocol = "http";
const contentserverhost = "localhost:8081";

// const authprotocol = "https";
// const authserverhost = "user-worker.sssvvfarewell2026.workers.dev";

// const authprotocol = "http";
// const authserverhost = "localhost:8787";

// const contentprotocol = "https";
// const contentserverhost = "content-microservice-worker.sssvvfarewell2026.workers.dev";

// const contentprotocol = "http";
// const contentserverhost = "localhost:8787";

// const shareprotocol = "https";
// const shareserverhost = "share.sssvvfarewell2026.workers.dev";

const APIENDPOINT_LOGIN = `${authprotocol}://${authserverhost}/auth/login`
const APIENDPOINT_REGISTER = `${authprotocol}://${authserverhost}/auth/register`
const APIENDPOINT_SELFUSER = `${authprotocol}://${authserverhost}/users/me`
const APIENDPOINT_CHKTOKEN = `${authprotocol}://${authserverhost}/auth/getNewTokenIfNotMatch`
const APIENDPOINT_ACTIVEUSERLIST = `${authprotocol}://${authserverhost}/users/getUsers`
const APIENDPOINT_USERBYID = `${authprotocol}://${authserverhost}/users/getUserById`
const APIENDPOINT_UPDATEUSER = `${authprotocol}://${authserverhost}/users/updateUser`

const APIENDPOINT_MYFILES = `${contentprotocol}://${contentserverhost}/uploads/getMyFiles`
const APIENDPOINT_DELETE_FILE = `${contentprotocol}://${contentserverhost}/uploads/delete`
const APIENDPOINT_FILES = `${contentprotocol}://${contentserverhost}/uploads/getFiles`
const APIENDPOINT_FILESCOUNT = `${contentprotocol}://${contentserverhost}/uploads/getCountByUser`
const APIENDPOINT_FAREWELLFILES = `${contentprotocol}://${contentserverhost}/uploads/getFarewellPics`

const APIENDPOINT_NOTES = `${contentprotocol}://${contentserverhost}/notes/getNotes`
const APIENDPOINT_MYNOTES = `${contentprotocol}://${contentserverhost}/notes/getMyNotes`
const APIENDPOINT_POSTNOTE = `${contentprotocol}://${contentserverhost}/notes/post`
const APIENDPOINT_DELETENOTE = `${contentprotocol}://${contentserverhost}/notes/deleteNote`
const APIENDPOINT_NOTESCOUNT = `${contentprotocol}://${contentserverhost}/notes/getCountByUser`

const APIENDPOINT_CONTENTALLCOUNTS = `${contentprotocol}://${contentserverhost}/counts/getAllCountsForAll`

const APIENDPOINT_CREATESHAREURL = `${shareprotocol}://${shareserverhost}/create_share`
const APIENDPOINT_SHAREURL = `${shareprotocol}://${shareserverhost}/share?id=`

const APIENDPOINT_ADMIN_GETINACTIVEACCOUNTS = `${authprotocol}://${authserverhost}/admin/users/getInactiveAccounts`
const APIENDPOINT_ADMIN_ACTIVATEACCOUNT = `${authprotocol}://${authserverhost}/admin/users/activateUser`
const APIENDPOINT_ADMIN_DELETEACCOUNT = `${authprotocol}://${authserverhost}/admin/users/deleteUser`
const APIENDPOINT_ADMIN_MAKEACCADMIN = `${authprotocol}://${authserverhost}/admin/users/makeAdmin`
const APIENDPOINT_ADMIN_REMACCADMIN = `${authprotocol}://${authserverhost}/admin/users/removeAdmin`
const APIENDPOINT_ADMIN_UPDATEUSER = `${authprotocol}://${authserverhost}/admin/users/editUser`

const APIENDPOINT_ADMIN_PINFILE = `${contentprotocol}://${contentserverhost}/admin/uploads/pin`
const APIENDPOINT_ADMIN_UNPINFILE = `${contentprotocol}://${contentserverhost}/admin/uploads/unpin`

const UPLOAD_SERVER_ENDPOINT = `https://electrobytes.ddns.net/sssvv_farewell/upload_server/upload`

const SECTIONID_TO_SECTION_DICT = {
    1: "10A",
    2: "10B",
    3: "10C",
    4: "10D",
    5: "10E"
};

function isUsernameValid(username) {
    const regex = /^[A-Za-z]+$/;
    return regex.test(username) && username.length > 3 && username.length < 64;
}

function isPasswordValid(password) {
    return password.length > 5;
}

function isNameValid(name) {
    return name.length > 2;
}

function isInstagramIDValid(igid) {
    const regex = /^(?!.*\.\.)(?!.*\.$)[^\W][\w.]{0,29}$/;
    return regex.test(igid);
}

function isSectionValid(section) {
    return section !== "";
}

async function sendPOSTRequest(url, body, authtoken) {
    try {
        if(authtoken) {
            let response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authtoken}`
                },
                body: JSON.stringify(body)
            });
            let result = await response.json();
            return result;
        }

        let response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body)
        });
        let result = await response.json();
        return result;
    } catch (error) {
        return {
            message: "The post request failed!"
        };
    }
}

async function sendGETRequest(url, authtoken) {
    if(authtoken) {
        let response = await fetch(url, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authtoken}`
            }
        });
        let result = await response.json();
        return result;
    }

    let response = await fetch(url, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        }
    });
    let result = await response.json();
    return result;
}

function isEmptyOrWhitespace(str) {
    return str.trim().length === 0;
}

function openInSystemBrowser() {
    const isInAppBrowser = /Instagram|FBAN|FBAV|Twitter|Line|WhatsApp|LinkedInApp|Snapchat|TikTok/i.test(navigator.userAgent);

    if (!isInAppBrowser) return;

    const url = window.location.href;
    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isIOS) {
        window.location.href = url.replace('https://', 'safari-https://');
    } else {
        window.location.href = `intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;
    }
}

(async function () {
    // const url = window.location.href;
    // const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

    // if (isIOS) {
    //     window.location.href = url.replace('https://', 'safari-https://');
    // } else {
    //     window.location.href = `intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;
    // }

    openInSystemBrowser();

    const path = window.location.pathname;
    if(path.endsWith("/login/index.html") || path.endsWith("/register/index.html") || path === "/login" || path === "/register") return;

    const authtoken = window.localStorage.getItem("authtoken");
    if(!authtoken) return;

    const tokenresponse = await sendGETRequest(APIENDPOINT_CHKTOKEN, authtoken);
    console.log(tokenresponse);
    if(tokenresponse['status'] === 1017) {
        localStorage.clear();
        window.location = "/login/index.html";
        return;
    }

    if(tokenresponse['tokenChanged']) {
        const udcomresponse = await sendGETRequest(APIENDPOINT_SELFUSER, authtoken);

        if("error" in udcomresponse) {
            localStorage.clear();
            return;
        }

        localStorage.setItem("userdata", JSON.stringify(udcomresponse["userdata"]));
        localStorage.setItem("authtoken", tokenresponse["token"]);
    }
})();