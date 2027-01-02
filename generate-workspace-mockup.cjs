const sharp = require("sharp");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const icons = require("lucide-react");
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const text = (x,y,s,size=16,fill="#18344d",weight=400) => '<text x="'+x+'" y="'+y+'" font-family="Segoe UI, Arial, sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+fill+'">'+esc(s)+'</text>';
const rect = (x,y,w,h,fill,r=0,stroke="none") => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>';
function icon(name,x,y,size=22,color="#087e83") {
 const C=icons[name] || icons.Settings;
 return renderToStaticMarkup(React.createElement(C,{x,y,width:size,height:size,stroke:color,strokeWidth:2,fill:"none"}));
}
let s = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><defs><linearGradient id="side" x2="0.3" y2="1"><stop stop-color="#006b72"/><stop offset="1" stop-color="#009c9b"/></linearGradient><linearGradient id="hero"><stop stop-color="#007c80"/><stop offset="1" stop-color="#35b6b2"/></linearGradient></defs>';
s+=rect(0,0,1600,900,"#e9f5f5")+rect(0,0,254,900,"url(#side)");
s+=rect(18,20,42,42,"#ffffff",9)+icon("GraduationCap",25,27,28,"#087fc0")+text(72,38,"HR Learning Hub",19,"#ffffff",700)+text(72,58,"Workspace",13,"#b9e9e8");
const nav=[["LayoutDashboard","Dashboard"],["BookOpen","Learning Courses"],["UsersRound","Recruitment Lab"],["FileText","Document Builder"],["Activity","Employee Simulator"],["ClipboardList","Quiz Center"],["Award","Certificate Center"],["GraduationCap","Trainer Dashboard"],["Settings","Settings"]];
nav.forEach(([i,l],n)=>{let y=102+n*58;if(n===8)s+=rect(10,y-8,234,46,"#f5ffff",12);s+=icon(i,25,y+3,22,n===8?"#007c80":"#d2f6f3")+text(59,y+21,l,16,n===8?"#00676c":"#ffffff",n===8?700:500);});
s+=rect(14,813,226,69,"#087f84",14)+rect(25,827,40,40,"#c8f2ed",20)+text(34,852,"AM",15,"#00656b",700)+text(76,840,"Alex Morgan",16,"#ffffff",700)+text(76,861,"HR People Partner",13,"#c4f0eb");
s+=rect(266,10,1324,880,"#f1f8f8",23,"#c4e0e3")+rect(266,10,1324,68,"#ffffff",20)+text(291,53,"Settings",26,"#152a43",700);
s+=rect(1308,23,225,38,"#d2f4ef",19)+icon("Building2",1321,31,21)+text(1352,48,"Horizon Tech Solutions",15,"#075b65",700)+icon("Bell",1551,31,23);
s+=rect(282,94,220,777,"#ffffff",17,"#cfe3e6")+text(301,128,"Settings Menu",19,"#18344d",700);
const menu=[["UserRound","Profile Settings"],["Building2","Company & Workspace"],["Database","Local Data"]];
menu.forEach(([i,l],n)=>{let y=150+n*51;if(n===1)s+=rect(291,y,201,45,"#cdf3ed",10);s+=rect(301,y+9,27,27,"#e1f6f4",7)+icon(i,306,y+14,17)+text(337,y+28,l,13,"#17425a",n===1?700:500);});
s+=text(301,329,"WEBSITE TOOLS",12,"#60798b",700);
nav.slice(1,8).forEach(([i,l],n)=>{let y=344+n*48;s+=icon(i,303,y+7,19)+text(337,y+23,l,14,"#29465b",500);});
s+=rect(516,94,1057,105,"url(#hero)",17)+icon("Building2",540,119,48,"#ffffff")+text(608,140,"Company & Workspace",29,"#ffffff",700)+text(608,171,"Manage company details and workspace preferences",16,"#d9fffa");
const cards=[
 ["Building2","Company Profile","Building2",[["Company Name","Horizon Tech Solutions"],["Email","hr@horizontech.io"],["Phone","+1 (555) 234-5678"],["Website","www.horizontech.io"],["Address","100 Innovation Drive, Suite 400"],["Location","San Francisco, CA"]]],
 ["Network","Organization Structure","Network",[["Department","Not configured"],["Department Code","Not configured"],["Department Head","Not configured"],["Job Title","HR People Partner"]]],
 ["MapPin","Branch Management","MapPin",[["Branch Name","Not configured"],["Branch Code","Not configured"],["Location","Not configured"],["Manager","Not configured"],["Contact","Not configured"]]],
 ["Laptop","Workspace Management","Laptop",[["Portal Name","HR Learning Hub"],["Workspace Owner","Alex Morgan"],["Workspace ID","Not configured"],["Background","Soft Blue"],["Storage","Local browser"]]],
 ["Globe","Regional Settings","Globe",[["Country","Not configured"],["State","Not configured"],["Timezone","Not configured"],["Language","English (default)"],["Date Format","Browser default"]]],
 ["Palette","Branding & Customization","Palette",[["Company","Horizon Tech Solutions"],["Portal Name","HR Learning Hub"],["Theme","Soft Blue"],["Logo","HRS logo"],["Background"," #F5F7FB"]]]
];
cards.forEach(([i,title,art,rows],n)=>{
 let x=516+(n%2)*532,y=214+Math.floor(n/2)*216;
 s+=rect(x,y,519,203,"#ffffff",15,"#cfe3e6")+icon(i,x+16,y+16,23)+text(x+48,y+35,(n+1)+". "+title,19,"#17344d",700);
 s+=rect(x+431,y+13,73,30,"#008681",15)+icon("Pencil",x+441,y+20,15,"#ffffff")+text(x+461,y+34,"Edit",13,"#ffffff",700);
 s+='<path d="M '+(x+16)+' '+(y+51)+' H '+(x+503)+'" stroke="#d5e8e9"/>';
 s+=rect(x+16,y+66,99,112,"#d9f5f1",12)+icon(art,x+39,y+94,53);
 rows.forEach(([k,v],j)=>{let yy=y+77+j*19;s+=text(x+129,yy,k,13,"#4b6578",600)+text(x+256,yy,":",13,"#658193")+text(x+270,yy,v,13,"#17344d",500);});
});
s+=text(524,879,"Design concept • Company contact details from Document Builder defaults. Unset fields are shown as Not configured.",13,"#527081",400)+'</svg>';
sharp(Buffer.from(s)).png().toFile("company-workspace-design.png").then(()=>console.log("Created company-workspace-design.png")).catch(e=>{console.error(e);process.exitCode=1});
