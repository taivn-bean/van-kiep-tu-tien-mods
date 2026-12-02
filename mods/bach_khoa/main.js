/*! Bách Khoa Vật Phẩm · Tác giả: Tai Nguyen Van.
 * Tra cứu mọi vật phẩm của game: tìm theo tên / mô tả (không cần dấu), lọc loại / phẩm / hệ / ngự linh,
 * xem thẻ vật phẩm của game, đánh dấu món có trong túi, ghim món muốn săn (lưu theo kiếp và xuyên kiếp).
 * Chỉ đọc dữ liệu game; thay đổi duy nhất là danh sách ghim trong dữ liệu của chính mod (qua action).
 * Giao diện viết bằng Preact + htm (nhúng sẵn bên dưới, không tải gì từ mạng):
 *   htm 3.1.1 (bản preact/standalone) © Jason Miller, giấy phép Apache-2.0 — https://github.com/developit/htm
 *   Preact © Jason Miller, giấy phép MIT — https://github.com/preactjs/preact
 *   Văn bản giấy phép đầy đủ: https://github.com/taivn-bean/van-kiep-tu-tien-mods/tree/main/licenses
 */
(function () {
  'use strict';
var PHIEN_BAN = '1.0.0';
  // ── Thư viện nhúng: htm/preact standalone (UMD). Bọc trong hàm với module/exports riêng để không tạo biến toàn cục. ──
  /* global define */
  var P = (function () {
    var module = { exports: {} }, exports = module.exports;
!function(e,n){"object"==typeof exports&&"undefined"!=typeof module?n(exports):"function"==typeof define&&define.amd?define(["exports"],n):n(e.htmPreact={})}(this,function(e){var n,_,t,o,r,u,l,i={},c=[],f=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i;function s(e,n){for(var _ in n)e[_]=n[_];return e}function a(e){var n=e.parentNode;n&&n.removeChild(e)}function p(e,_,t){var o,r,u,l={};for(u in _)"key"==u?o=_[u]:"ref"==u?r=_[u]:l[u]=_[u];if(arguments.length>2&&(l.children=arguments.length>3?n.call(arguments,2):t),"function"==typeof e&&null!=e.defaultProps)for(u in e.defaultProps)void 0===l[u]&&(l[u]=e.defaultProps[u]);return h(e,l,o,r,null)}function h(e,n,o,r,u){var l={type:e,props:n,key:o,ref:r,__k:null,__:null,__b:0,__e:null,__d:void 0,__c:null,__h:null,constructor:void 0,__v:null==u?++t:u};return null!=_.vnode&&_.vnode(l),l}function d(e){return e.children}function v(e,n){this.props=e,this.context=n}function y(e,n){if(null==n)return e.__?y(e.__,e.__.__k.indexOf(e)+1):null;for(var _;n<e.__k.length;n++)if(null!=(_=e.__k[n])&&null!=_.__e)return _.__e;return"function"==typeof e.type?y(e):null}function m(e){var n,_;if(null!=(e=e.__)&&null!=e.__c){for(e.__e=e.__c.base=null,n=0;n<e.__k.length;n++)if(null!=(_=e.__k[n])&&null!=_.__e){e.__e=e.__c.base=_.__e;break}return m(e)}}function g(e){(!e.__d&&(e.__d=!0)&&o.push(e)&&!k.__r++||u!==_.debounceRendering)&&((u=_.debounceRendering)||r)(k)}function k(){for(var e;k.__r=o.length;)e=o.sort(function(e,n){return e.__v.__b-n.__v.__b}),o=[],e.some(function(e){var n,_,t,o,r,u;e.__d&&(r=(o=(n=e).__v).__e,(u=n.__P)&&(_=[],(t=s({},o)).__v=o.__v+1,D(u,o,t,n.__n,void 0!==u.ownerSVGElement,null!=o.__h?[r]:null,_,null==r?y(o):r,o.__h),w(_,o),o.__e!=r&&m(o)))})}function b(e,n,_,t,o,r,u,l,f,s){var a,p,v,m,g,k,b,H=t&&t.__k||c,E=H.length;for(_.__k=[],a=0;a<n.length;a++)if(null!=(m=_.__k[a]=null==(m=n[a])||"boolean"==typeof m?null:"string"==typeof m||"number"==typeof m||"bigint"==typeof m?h(null,m,null,null,m):Array.isArray(m)?h(d,{children:m},null,null,null):m.__b>0?h(m.type,m.props,m.key,null,m.__v):m)){if(m.__=_,m.__b=_.__b+1,null===(v=H[a])||v&&m.key==v.key&&m.type===v.type)H[a]=void 0;else for(p=0;p<E;p++){if((v=H[p])&&m.key==v.key&&m.type===v.type){H[p]=void 0;break}v=null}D(e,m,v=v||i,o,r,u,l,f,s),g=m.__e,(p=m.ref)&&v.ref!=p&&(b||(b=[]),v.ref&&b.push(v.ref,null,m),b.push(p,m.__c||g,m)),null!=g?(null==k&&(k=g),"function"==typeof m.type&&null!=m.__k&&m.__k===v.__k?m.__d=f=C(m,f,e):f=x(e,m,v,H,g,f),s||"option"!==_.type?"function"==typeof _.type&&(_.__d=f):e.value=""):f&&v.__e==f&&f.parentNode!=e&&(f=y(v))}for(_.__e=k,a=E;a--;)null!=H[a]&&("function"==typeof _.type&&null!=H[a].__e&&H[a].__e==_.__d&&(_.__d=y(t,a+1)),A(H[a],H[a]));if(b)for(a=0;a<b.length;a++)U(b[a],b[++a],b[++a])}function C(e,n,_){var t,o;for(t=0;t<e.__k.length;t++)(o=e.__k[t])&&(o.__=e,n="function"==typeof o.type?C(o,n,_):x(_,o,o,e.__k,o.__e,n));return n}function x(e,n,_,t,o,r){var u,l,i;if(void 0!==n.__d)u=n.__d,n.__d=void 0;else if(null==_||o!=r||null==o.parentNode)e:if(null==r||r.parentNode!==e)e.appendChild(o),u=null;else{for(l=r,i=0;(l=l.nextSibling)&&i<t.length;i+=2)if(l==o)break e;e.insertBefore(o,r),u=r}return void 0!==u?u:o.nextSibling}function H(e,n,_){"-"===n[0]?e.setProperty(n,_):e[n]=null==_?"":"number"!=typeof _||f.test(n)?_:_+"px"}function E(e,n,_,t,o){var r;e:if("style"===n)if("string"==typeof _)e.style.cssText=_;else{if("string"==typeof t&&(e.style.cssText=t=""),t)for(n in t)_&&n in _||H(e.style,n,"");if(_)for(n in _)t&&_[n]===t[n]||H(e.style,n,_[n])}else if("o"===n[0]&&"n"===n[1])r=n!==(n=n.replace(/Capture$/,"")),n=n.toLowerCase()in e?n.toLowerCase().slice(2):n.slice(2),e.l||(e.l={}),e.l[n+r]=_,_?t||e.addEventListener(n,r?S:P,r):e.removeEventListener(n,r?S:P,r);else if("dangerouslySetInnerHTML"!==n){if(o)n=n.replace(/xlink[H:h]/,"h").replace(/sName$/,"s");else if("href"!==n&&"list"!==n&&"form"!==n&&"tabIndex"!==n&&"download"!==n&&n in e)try{e[n]=null==_?"":_;break e}catch(e){}"function"==typeof _||(null!=_&&(!1!==_||"a"===n[0]&&"r"===n[1])?e.setAttribute(n,_):e.removeAttribute(n))}}function P(e){this.l[e.type+!1](_.event?_.event(e):e)}function S(e){this.l[e.type+!0](_.event?_.event(e):e)}function D(e,n,t,o,r,u,l,i,c){var f,a,p,h,y,m,g,k,C,x,H,E=n.type;if(void 0!==n.constructor)return null;null!=t.__h&&(c=t.__h,i=n.__e=t.__e,n.__h=null,u=[i]),(f=_.__b)&&f(n);try{e:if("function"==typeof E){if(k=n.props,C=(f=E.contextType)&&o[f.__c],x=f?C?C.props.value:f.__:o,t.__c?g=(a=n.__c=t.__c).__=a.__E:("prototype"in E&&E.prototype.render?n.__c=a=new E(k,x):(n.__c=a=new v(k,x),a.constructor=E,a.render=M),C&&C.sub(a),a.props=k,a.state||(a.state={}),a.context=x,a.__n=o,p=a.__d=!0,a.__h=[]),null==a.__s&&(a.__s=a.state),null!=E.getDerivedStateFromProps&&(a.__s==a.state&&(a.__s=s({},a.__s)),s(a.__s,E.getDerivedStateFromProps(k,a.__s))),h=a.props,y=a.state,p)null==E.getDerivedStateFromProps&&null!=a.componentWillMount&&a.componentWillMount(),null!=a.componentDidMount&&a.__h.push(a.componentDidMount);else{if(null==E.getDerivedStateFromProps&&k!==h&&null!=a.componentWillReceiveProps&&a.componentWillReceiveProps(k,x),!a.__e&&null!=a.shouldComponentUpdate&&!1===a.shouldComponentUpdate(k,a.__s,x)||n.__v===t.__v){a.props=k,a.state=a.__s,n.__v!==t.__v&&(a.__d=!1),a.__v=n,n.__e=t.__e,n.__k=t.__k,n.__k.forEach(function(e){e&&(e.__=n)}),a.__h.length&&l.push(a);break e}null!=a.componentWillUpdate&&a.componentWillUpdate(k,a.__s,x),null!=a.componentDidUpdate&&a.__h.push(function(){a.componentDidUpdate(h,y,m)})}a.context=x,a.props=k,a.state=a.__s,(f=_.__r)&&f(n),a.__d=!1,a.__v=n,a.__P=e,f=a.render(a.props,a.state,a.context),a.state=a.__s,null!=a.getChildContext&&(o=s(s({},o),a.getChildContext())),p||null==a.getSnapshotBeforeUpdate||(m=a.getSnapshotBeforeUpdate(h,y)),H=null!=f&&f.type===d&&null==f.key?f.props.children:f,b(e,Array.isArray(H)?H:[H],n,t,o,r,u,l,i,c),a.base=n.__e,n.__h=null,a.__h.length&&l.push(a),g&&(a.__E=a.__=null),a.__e=!1}else null==u&&n.__v===t.__v?(n.__k=t.__k,n.__e=t.__e):n.__e=T(t.__e,n,t,o,r,u,l,c);(f=_.diffed)&&f(n)}catch(e){n.__v=null,(c||null!=u)&&(n.__e=i,n.__h=!!c,u[u.indexOf(i)]=null),_.__e(e,n,t)}}function w(e,n){_.__c&&_.__c(n,e),e.some(function(n){try{e=n.__h,n.__h=[],e.some(function(e){e.call(n)})}catch(e){_.__e(e,n.__v)}})}function T(e,_,t,o,r,u,l,c){var f,s,p,h=t.props,d=_.props,v=_.type,m=0;if("svg"===v&&(r=!0),null!=u)for(;m<u.length;m++)if((f=u[m])&&(f===e||(v?f.localName==v:3==f.nodeType))){e=f,u[m]=null;break}if(null==e){if(null===v)return document.createTextNode(d);e=r?document.createElementNS("http://www.w3.org/2000/svg",v):document.createElement(v,d.is&&d),u=null,c=!1}if(null===v)h===d||c&&e.data===d||(e.data=d);else{if(u=u&&n.call(e.childNodes),s=(h=t.props||i).dangerouslySetInnerHTML,p=d.dangerouslySetInnerHTML,!c){if(null!=u)for(h={},m=0;m<e.attributes.length;m++)h[e.attributes[m].name]=e.attributes[m].value;(p||s)&&(p&&(s&&p.__html==s.__html||p.__html===e.innerHTML)||(e.innerHTML=p&&p.__html||""))}if(function(e,n,_,t,o){var r;for(r in _)"children"===r||"key"===r||r in n||E(e,r,null,_[r],t);for(r in n)o&&"function"!=typeof n[r]||"children"===r||"key"===r||"value"===r||"checked"===r||_[r]===n[r]||E(e,r,n[r],_[r],t)}(e,d,h,r,c),p)_.__k=[];else if(m=_.props.children,b(e,Array.isArray(m)?m:[m],_,t,o,r&&"foreignObject"!==v,u,l,u?u[0]:t.__k&&y(t,0),c),null!=u)for(m=u.length;m--;)null!=u[m]&&a(u[m]);c||("value"in d&&void 0!==(m=d.value)&&(m!==e.value||"progress"===v&&!m)&&E(e,"value",m,h.value,!1),"checked"in d&&void 0!==(m=d.checked)&&m!==e.checked&&E(e,"checked",m,h.checked,!1))}return e}function U(e,n,t){try{"function"==typeof e?e(n):e.current=n}catch(e){_.__e(e,t)}}function A(e,n,t){var o,r;if(_.unmount&&_.unmount(e),(o=e.ref)&&(o.current&&o.current!==e.__e||U(o,null,n)),null!=(o=e.__c)){if(o.componentWillUnmount)try{o.componentWillUnmount()}catch(e){_.__e(e,n)}o.base=o.__P=null}if(o=e.__k)for(r=0;r<o.length;r++)o[r]&&A(o[r],n,"function"!=typeof e.type);t||null==e.__e||a(e.__e),e.__e=e.__d=void 0}function M(e,n,_){return this.constructor(e,_)}n=c.slice,_={__e:function(e,n){for(var _,t,o;n=n.__;)if((_=n.__c)&&!_.__)try{if((t=_.constructor)&&null!=t.getDerivedStateFromError&&(_.setState(t.getDerivedStateFromError(e)),o=_.__d),null!=_.componentDidCatch&&(_.componentDidCatch(e),o=_.__d),o)return _.__E=_}catch(n){e=n}throw e}},t=0,v.prototype.setState=function(e,n){var _;_=null!=this.__s&&this.__s!==this.state?this.__s:this.__s=s({},this.state),"function"==typeof e&&(e=e(s({},_),this.props)),e&&s(_,e),null!=e&&this.__v&&(n&&this.__h.push(n),g(this))},v.prototype.forceUpdate=function(e){this.__v&&(this.__e=!0,e&&this.__h.push(e),g(this))},v.prototype.render=d,o=[],r="function"==typeof Promise?Promise.prototype.then.bind(Promise.resolve()):setTimeout,k.__r=0,l=0;var F,L,N,W=0,R=[],I=_.__b,O=_.__r,V=_.diffed,q=_.__c,B=_.unmount;function $(e,n){_.__h&&_.__h(L,e,W||n),W=0;var t=L.__H||(L.__H={__:[],__h:[]});return e>=t.__.length&&t.__.push({}),t.__[e]}function j(e){return W=1,G(ee,e)}function G(e,n,_){var t=$(F++,2);return t.t=e,t.__c||(t.__=[_?_(n):ee(void 0,n),function(e){var n=t.t(t.__[0],e);t.__[0]!==n&&(t.__=[n,t.__[1]],t.__c.setState({}))}],t.__c=L),t.__}function z(e,n){var t=$(F++,4);!_.__s&&Z(t.__H,n)&&(t.__=e,t.__H=n,L.__h.push(t))}function J(e,n){var _=$(F++,7);return Z(_.__H,n)&&(_.__=e(),_.__H=n,_.__h=e),_.__}function K(){R.forEach(function(e){if(e.__P)try{e.__H.__h.forEach(X),e.__H.__h.forEach(Y),e.__H.__h=[]}catch(n){e.__H.__h=[],_.__e(n,e.__v)}}),R=[]}_.__b=function(e){L=null,I&&I(e)},_.__r=function(e){O&&O(e),F=0;var n=(L=e.__c).__H;n&&(n.__h.forEach(X),n.__h.forEach(Y),n.__h=[])},_.diffed=function(e){V&&V(e);var n=e.__c;n&&n.__H&&n.__H.__h.length&&(1!==R.push(n)&&N===_.requestAnimationFrame||((N=_.requestAnimationFrame)||function(e){var n,_=function(){clearTimeout(t),Q&&cancelAnimationFrame(n),setTimeout(e)},t=setTimeout(_,100);Q&&(n=requestAnimationFrame(_))})(K)),L=void 0},_.__c=function(e,n){n.some(function(e){try{e.__h.forEach(X),e.__h=e.__h.filter(function(e){return!e.__||Y(e)})}catch(t){n.some(function(e){e.__h&&(e.__h=[])}),n=[],_.__e(t,e.__v)}}),q&&q(e,n)},_.unmount=function(e){B&&B(e);var n=e.__c;if(n&&n.__H)try{n.__H.__.forEach(X)}catch(e){_.__e(e,n.__v)}};var Q="function"==typeof requestAnimationFrame;function X(e){var n=L;"function"==typeof e.__c&&e.__c(),L=n}function Y(e){var n=L;e.__c=e.__(),L=n}function Z(e,n){return!e||e.length!==n.length||n.some(function(n,_){return n!==e[_]})}function ee(e,n){return"function"==typeof n?n(e):n}var ne=function(e,n,_,t){var o;n[0]=0;for(var r=1;r<n.length;r++){var u=n[r++],l=n[r]?(n[0]|=u?1:2,_[n[r++]]):n[++r];3===u?t[0]=l:4===u?t[1]=Object.assign(t[1]||{},l):5===u?(t[1]=t[1]||{})[n[++r]]=l:6===u?t[1][n[++r]]+=l+"":u?(o=e.apply(l,ne(e,l,_,["",null])),t.push(o),l[0]?n[0]|=2:(n[r-2]=0,n[r]=o)):t.push(l)}return t},_e=new Map,te=function(e){var n=_e.get(this);return n||(n=new Map,_e.set(this,n)),(n=ne(this,n.get(e)||(n.set(e,n=function(e){for(var n,_,t=1,o="",r="",u=[0],l=function(e){1===t&&(e||(o=o.replace(/^\s*\n\s*|\s*\n\s*$/g,"")))?u.push(0,e,o):3===t&&(e||o)?(u.push(3,e,o),t=2):2===t&&"..."===o&&e?u.push(4,e,0):2===t&&o&&!e?u.push(5,0,!0,o):t>=5&&((o||!e&&5===t)&&(u.push(t,0,o,_),t=6),e&&(u.push(t,e,0,_),t=6)),o=""},i=0;i<e.length;i++){i&&(1===t&&l(),l(i));for(var c=0;c<e[i].length;c++)n=e[i][c],1===t?"<"===n?(l(),u=[u],t=3):o+=n:4===t?"--"===o&&">"===n?(t=1,o=""):o=n+o[0]:r?n===r?r="":o+=n:'"'===n||"'"===n?r=n:">"===n?(l(),t=1):t&&("="===n?(t=5,_=o,o=""):"/"===n&&(t<5||">"===e[i][c+1])?(l(),3===t&&(u=u[0]),t=u,(u=u[0]).push(2,0,t),t=0):" "===n||"\t"===n||"\n"===n||"\r"===n?(l(),t=2):o+=n),3===t&&"!--"===o&&(t=4,u=u[0])}return l(),u}(e)),n),arguments,[])).length>1?n:n[0]}.bind(p);e.h=p,e.html=te,e.render=function(e,t,o){var r,u,l;_.__&&_.__(e,t),u=(r="function"==typeof o)?null:o&&o.__k||t.__k,l=[],D(t,e=(!r&&o||t).__k=p(d,null,[e]),u||i,i,void 0!==t.ownerSVGElement,!r&&o?[o]:u?null:t.firstChild?n.call(t.childNodes):null,l,!r&&o?o:u?u.__e:t.firstChild,r),w(l,e)},e.Component=v,e.createContext=function(e,n){var _={__c:n="__cC"+l++,__:e,Consumer:function(e,n){return e.children(n)},Provider:function(e){var _,t;return this.getChildContext||(_=[],(t={})[n]=this,this.getChildContext=function(){return t},this.shouldComponentUpdate=function(e){this.props.value!==e.value&&_.some(g)},this.sub=function(e){_.push(e);var n=e.componentWillUnmount;e.componentWillUnmount=function(){_.splice(_.indexOf(e),1),n&&n.call(e)}}),e.children}};return _.Provider.__=_.Consumer.contextType=_},e.useState=j,e.useReducer=G,e.useEffect=function(e,n){var t=$(F++,3);!_.__s&&Z(t.__H,n)&&(t.__=e,t.__H=n,L.__H.__h.push(t))},e.useLayoutEffect=z,e.useRef=function(e){return W=5,J(function(){return{current:e}},[])},e.useImperativeHandle=function(e,n,_){W=6,z(function(){"function"==typeof e?e(n()):e&&(e.current=n())},null==_?_:_.concat(e))},e.useMemo=J,e.useCallback=function(e,n){return W=8,J(function(){return e},n)},e.useContext=function(e){var n=L.context[e.__c],_=$(F++,9);return _.c=e,n?(null==_.__&&(_.__=!0,n.sub(L)),n.props.value):e.__},e.useDebugValue=function(e,n){_.useDebugValue&&_.useDebugValue(n?n(e):e)},e.useErrorBoundary=function(e){var n=$(F++,10),_=j();return n.__=e,L.componentDidCatch||(L.componentDidCatch=function(e){n.__&&n.__(e),_[1](e)}),[_[0],function(){_[1](void 0)}]}});

    return module.exports;
  })();

  var html = P.html, render = P.render, useState = P.useState, useEffect = P.useEffect, useMemo = P.useMemo, useRef = P.useRef;

  var MOD_ID = 'bach_khoa';
  var TT = null, MOD = null;
  var GIOI_HAN_TRANG = 60;     // số dòng hiện mỗi lần, bấm "Xem thêm" để tăng
  var GHIM_TOI_DA = 200;

  var TEN_LOAI = {
    dan_duoc: 'Đan dược', phu_luc: 'Phù lục', cong_phap: 'Công pháp', phap_khi: 'Pháp khí', linh_duoc: 'Linh dược',
    nguyen_lieu: 'Nguyên liệu', yeu_tai: 'Yêu tài', don_phuong: 'Bí phương', tru_vat: 'Trữ vật', dung_cu: 'Dụng cụ',
    phuong_tien: 'Phương tiện', di_hoa: 'Dị hỏa', dac_san: 'Hàng buôn', lenh_bai: 'Lệnh bài', tran_van: 'Trận văn',
    trung_thu: 'Trứng thú', tran_ban: 'Trận bàn', khac: 'Khác'
  };
  var TEN_PHAM = ['', 'Phàm', 'Hoàng', 'Huyền', 'Địa', 'Thiên', 'Tiên', 'Thần', 'Nghịch Thiên'];
  var TEN_HE = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Ám', vo_sac: 'Vô sắc' };
  var NGU_LINH = { thu: ['thu', 'linh_thu'], khoi_loi: ['khoi_loi'], hon: ['hon'], thi: ['thi'], trung: ['trung'] };
  var TEN_NGU_LINH = { thu: 'Thú', khoi_loi: 'Khôi lỗi', hon: 'Hồn', thi: 'Thi', trung: 'Trùng' };

  function loiCua(e) { return (e && e.message) || String(e); }
  function soDep(n) { try { return Number(n || 0).toLocaleString('vi-VN'); } catch (e) { return String(n); } }
  function tenLoai(id) { return TEN_LOAI[id] || id || 'Khác'; }
  // Bỏ dấu để tìm "kiem" ra "Kiếm".
  function khongDau(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  }
  function nlCua(it) {
    var l = it && it.ngu_linh && it.ngu_linh.loai;
    if (!l) return '';
    for (var k in NGU_LINH) if (NGU_LINH[k].indexOf(String(l)) >= 0) return k;
    return '';
  }

  // ── Dữ liệu ──
  var cacheDs = null;
  function danhSach() {
    var items = TT && TT.content && TT.content.items;
    if (!items) return [];
    if (cacheDs && cacheDs.src === items) return cacheDs.ds;
    var ds = [];
    items.forEach(function (it) {
      if (!it || typeof it.id !== 'string' || it.id.indexOf('~') >= 0 || !it.ten) return;   // bỏ biến thể do mod tạo
      ds.push({ it: it, tim: khongDau(it.ten + ' ' + (it.mo_ta || '')), ten: khongDau(it.ten), nl: nlCua(it) });
    });
    ds.sort(function (a, b) {
      return (Number(b.it.pham_cap) || 0) - (Number(a.it.pham_cap) || 0) || a.ten.localeCompare(b.ten);
    });
    cacheDs = { src: items, ds: ds };
    return ds;
  }
  function trangThai() { try { var st = TT.state(); return st && st.run && st.run.nhanVat ? st : null; } catch (e) { return null; } }
  function tuiDo() { var st = trangThai(); return (st && st.run.nhanVat.tuiDo) || {}; }
  // Danh sách ghim: bản trong kiếp (luôn được lưu sau mỗi hành động) ưu tiên hơn bản xuyên kiếp (chỉ lưu khi hết kiếp).
  function dsGhim() {
    try {
      var st = TT.state(), d = st && st.run && st.run.modData && st.run.modData[MOD_ID];
      if (d && Array.isArray(d.ghim)) return d.ghim;
      var m = st && st.meta && st.meta.modData && st.meta.modData[MOD_ID];
      return m && Array.isArray(m.ghim) ? m.ghim : [];
    } catch (e) { return []; }
  }

  // ── Hành động: bật / tắt ghim (lưu cả meta và bản sao trong kiếp) ──
  function hanhDongGhim(env, arg, ctx) {
    try {
      var id = String((arg && arg.id) || '');
      var content = (env && env.content) || TT.content;
      if (!id || !content.items.has(id)) return 'khong_tick';
      var m = ctx.metaData() || {}, d = null;
      try { d = ctx.data(); } catch (e) { d = null; }
      var ds = d && Array.isArray(d.ghim) ? d.ghim.slice() : (Array.isArray(m.ghim) ? m.ghim.slice() : []);
      var i = ds.indexOf(id);
      if (i >= 0) ds.splice(i, 1); else if (ds.length < GHIM_TOI_DA) ds.push(id);
      ctx.setMetaData(Object.assign({}, m, { ghim: ds }));
      try { ctx.setData(Object.assign({}, d || {}, { ghim: ds })); } catch (e2) { /* chưa vào kiếp: chỉ có meta */ }
    } catch (e) { MOD.log('Lỗi ghim: ' + loiCua(e)); }
    return 'khong_tick';
  }

  // ── Thành phần dùng ui.kit của game trong Preact: tạo khi gắn, destroy khi gỡ ──
  function KitEl(props) {
    var ref = useRef(null);
    useEffect(function () {
      var host = ref.current, e = null;
      try { e = MOD.ui.kit[props.kind](props.opts); if (e && host) host.appendChild(e); } catch (er) { MOD.log('kit.' + props.kind + ' lỗi: ' + loiCua(er)); }
      return function () {
        try { if (e && typeof e.destroy === 'function') e.destroy(); } catch (x) { /* bỏ qua */ }
        if (e && e.parentNode) e.parentNode.removeChild(e);
      };
    }, [props.kind, props.khoa]);
    return html`<span ref=${ref} class=${props.cls || ''}></span>`;
  }

  // Theo dõi trạng thái game (túi đồ, ghim) để vẽ lại; gộp nhiều lần đổi trong 1 khung hình.
  function useTheoDoi() {
    var s = useState(0), dat = s[1];
    useEffect(function () {
      var hen = 0, huy = null;
      try { huy = TT.subscribe(function () { if (!hen) hen = requestAnimationFrame(function () { hen = 0; dat(function (x) { return x + 1; }); }); }); } catch (e) { huy = null; }
      return function () { if (hen) cancelAnimationFrame(hen); try { if (typeof huy === 'function') huy(); } catch (e) { /* bỏ qua */ } };
    }, []);
  }

  function Chip(props) {
    return html`<button type="button" class=${'bk-chip' + (props.on ? ' bk-on' : '') + (props.cls ? ' ' + props.cls : '')}
      aria-pressed=${props.on ? 'true' : 'false'} title=${props.title || ''} onClick=${props.onClick}>${props.children}</button>`;
  }

  function Dong(props) {
    var x = props.x, it = x.it, co = props.co, ghim = props.ghim, mo = props.mo;
    var pham = Number(it.pham_cap) || 1;
    var he = Array.isArray(it.he) ? it.he : [];
    return html`<div class=${'bk-dong' + (mo ? ' bk-mo' : '')}>
      <div class="bk-dau" role="button" tabindex="0" onClick=${props.onMo}
        onKeyDown=${function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); props.onMo(); } }}>
        <${KitEl} kind="itemIcon" opts=${{ id: it.id, size: 32 }} khoa=${it.id} cls="bk-ic" />
        <div class="bk-ten">
          <b class=${'bnv-pham pham-' + pham}>${it.ten}</b>
          <span class="bk-phu">${tenLoai(it.loai)}${he.length ? ' · ' + he.map(function (h) { return TEN_HE[h] || h; }).join('/') : ''}${x.nl ? ' · ngự ' + TEN_NGU_LINH[x.nl] : ''}</span>
        </div>
        <div class="bk-ben">
          ${co > 0 && html`<span class="bk-tui" title="Có trong túi">🎒 ${co}</span>`}
          ${Number(it.gia) > 0 && html`<span class="bk-gia">◈ ${soDep(it.gia)}</span>`}
        </div>
        <button type="button" class=${'bk-ghim' + (ghim ? ' bk-on' : '')} title=${ghim ? 'Bỏ ghim' : 'Ghim món muốn săn'}
          aria-pressed=${ghim ? 'true' : 'false'} onClick=${function (e) { e.stopPropagation(); props.onGhim(); }}>📌</button>
      </div>
      ${mo && html`<div class="bk-the"><${KitEl} kind="itemCard" opts=${{ id: it.id }} khoa=${it.id} /></div>`}
    </div>`;
  }

  function App() {
    useTheoDoi();
    var sQ = useState(''), q = sQ[0], datQ = sQ[1];
    var sLoai = useState(''), loai = sLoai[0], datLoai = sLoai[1];
    var sPham = useState([]), phamChon = sPham[0], datPham = sPham[1];
    var sHe = useState(''), he = sHe[0], datHe = sHe[1];
    var sNl = useState(''), nl = sNl[0], datNl = sNl[1];
    var sCo = useState(false), chiCo = sCo[0], datCo = sCo[1];
    var sG = useState(false), chiGhim = sG[0], datChiGhim = sG[1];
    var sN = useState(GIOI_HAN_TRANG), gioiHan = sN[0], datGioiHan = sN[1];
    var sMo = useState(''), mo = sMo[0], datMo = sMo[1];

    var ds = danhSach(), tui = tuiDo(), ghim = dsGhim(), coKiep = !!trangThai();
    var ghimSet = useMemo(function () { return new Set(ghim); }, [ghim]);
    var dsLoai = useMemo(function () {
      var dem = {};
      ds.forEach(function (x) { dem[x.it.loai] = (dem[x.it.loai] || 0) + 1; });
      return Object.keys(dem).sort(function (a, b) { return tenLoai(a).localeCompare(tenLoai(b)); }).map(function (k) { return [k, dem[k]]; });
    }, [ds]);

    var qk = khongDau(q.trim());
    var loc = useMemo(function () {
      return ds.filter(function (x) {
        var it = x.it;
        if (loai && it.loai !== loai) return false;
        if (phamChon.length && phamChon.indexOf(Number(it.pham_cap) || 1) < 0) return false;
        if (he && !(Array.isArray(it.he) && it.he.indexOf(he) >= 0)) return false;
        if (nl && x.nl !== nl) return false;
        if (chiCo && !(Number(tui[it.id]) > 0)) return false;
        if (chiGhim && !ghimSet.has(it.id)) return false;
        if (qk && x.tim.indexOf(qk) < 0) return false;
        return true;
      });
    }, [ds, loai, phamChon, he, nl, chiCo, chiGhim, qk, tui, ghimSet]);

    useEffect(function () { datGioiHan(GIOI_HAN_TRANG); }, [loai, phamChon, he, nl, chiCo, chiGhim, qk]);

    function batPham(p) { datPham(phamChon.indexOf(p) >= 0 ? phamChon.filter(function (x) { return x !== p; }) : phamChon.concat([p])); }
    function ghimMon(id) {
      if (!coKiep) { MOD.ui.toast('Vào một kiếp để ghim'); return; }
      try { TT.game.modAction(MOD_ID, 'ghim', { id: id }); } catch (e) { MOD.log('Không ghim được: ' + loiCua(e)); }
    }
    function xoaLoc() { datQ(''); datLoai(''); datPham([]); datHe(''); datNl(''); datCo(false); datChiGhim(false); }
    var coLoc = q || loai || phamChon.length || he || nl || chiCo || chiGhim;
    var hien = loc.slice(0, gioiHan);

    return html`<div class="bk">
      <div class="bk-loc">
        <input class="mod-kit-nhap bk-tim" type="search" placeholder="🔍 Tìm tên hoặc mô tả…" value=${q}
          onInput=${function (e) { datQ(e.currentTarget.value); }} />
        <div class="bk-hang">
          <select class="bk-sel" value=${loai} onChange=${function (e) { datLoai(e.currentTarget.value); }} aria-label="Loại">
            <option value="">Mọi loại</option>
            ${dsLoai.map(function (x) { return html`<option value=${x[0]}>${tenLoai(x[0])} (${x[1]})</option>`; })}
          </select>
          <select class="bk-sel" value=${he} onChange=${function (e) { datHe(e.currentTarget.value); }} aria-label="Hệ">
            <option value="">Mọi hệ</option>
            ${Object.keys(TEN_HE).map(function (h) { return html`<option value=${h}>${TEN_HE[h]}</option>`; })}
          </select>
          <select class="bk-sel" value=${nl} onChange=${function (e) { datNl(e.currentTarget.value); }} aria-label="Ngự linh">
            <option value="">Ngự linh: mọi</option>
            ${Object.keys(TEN_NGU_LINH).map(function (k) { return html`<option value=${k}>Ngự ${TEN_NGU_LINH[k]}</option>`; })}
          </select>
        </div>
        <div class="bk-hang">
          ${[1, 2, 3, 4, 5, 6, 7, 8].map(function (p) {
            return html`<${Chip} on=${phamChon.indexOf(p) >= 0} cls=${'bnv-pham pham-' + p} onClick=${function () { batPham(p); }}>${TEN_PHAM[p]}<//>`;
          })}
        </div>
        <div class="bk-hang">
          <${Chip} on=${chiCo} onClick=${function () { datCo(!chiCo); }} title="Chỉ món đang có trong túi">🎒 Có trong túi<//>
          <${Chip} on=${chiGhim} onClick=${function () { datChiGhim(!chiGhim); }} title="Chỉ món đã ghim">📌 Đã ghim (${ghim.length})<//>
          <span class="bk-dem">${soDep(loc.length)} / ${soDep(ds.length)} món</span>
          ${coLoc && html`<button type="button" class="bk-xoa" onClick=${xoaLoc}>✕ Bỏ lọc</button>`}
        </div>
      </div>
      <div class="bk-ds">
        ${hien.length ? hien.map(function (x) {
          return html`<${Dong} key=${x.it.id} x=${x} co=${Number(tui[x.it.id]) || 0} ghim=${ghimSet.has(x.it.id)} mo=${mo === x.it.id}
            onMo=${function () { datMo(mo === x.it.id ? '' : x.it.id); }} onGhim=${function () { ghimMon(x.it.id); }} />`;
        }) : html`<div class="bk-trong">Không có món nào khớp</div>`}
        ${loc.length > gioiHan && html`<button type="button" class="bk-them" onClick=${function () { datGioiHan(gioiHan + GIOI_HAN_TRANG); }}>Xem thêm (${soDep(loc.length - gioiHan)})</button>`}
      </div>
    </div>`;
  }

  // CSS: chỉ bố cục, màu / chữ theo biến của game.
  var CSS = [
    '.bk{display:flex;flex-direction:column;gap:8px;font-size:calc(13px * var(--co-chu, 1));min-height:0}',
    '.bk-loc{display:flex;flex-direction:column;gap:6px;position:sticky;top:0;z-index:1;background:var(--giay);padding-bottom:6px;border-bottom:1px solid var(--vien-trong)}',
    '.bk-tim{width:100%;box-sizing:border-box;text-align:left!important;padding:4px 8px!important;min-height:32px}',
    '.bk-hang{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center}',
    '.bk-sel{flex:1 1 120px;min-width:0;min-height:30px;font:inherit;color:var(--muc);background:transparent;border:1px solid var(--vien-muc)}',
    '.hud-khung button.bk-chip,.bk-chip{padding:2px 8px;min-height:28px;border-radius:1px}',
    '.hud-khung button.bk-chip.bk-on,.bk-chip.bk-on{border-color:var(--chu-do);box-shadow:inset 0 0 0 1px var(--chu-do);font-weight:700}',
    '.bk-dem{margin-left:auto;color:var(--muc-nhat);white-space:nowrap}',
    '.hud-khung button.bk-xoa,.bk-xoa{padding:2px 8px;min-height:28px}',
    '.bk-ds{display:flex;flex-direction:column}',
    '.bk-dong{border-bottom:1px dashed var(--vien-trong)}',
    '.bk-dau{display:flex;align-items:center;gap:8px;padding:4px 2px;cursor:pointer;min-height:40px}',
    '.bk-dau:hover{background:color-mix(in srgb, var(--chu-do) 6%, transparent)}',
    '.bk-ic{flex:none;display:inline-flex}',
    '.bk-ten{display:flex;flex-direction:column;min-width:0;flex:1 1 auto}',
    '.bk-ten b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.bk-phu{color:var(--muc-nhat);font-size:.9em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.bk-ben{display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex:none;font-size:.9em}',
    '.bk-gia{color:var(--muc-nhat)}.bk-tui{color:var(--ngoc-luc)}',
    '.hud-khung button.bk-ghim,.bk-ghim{flex:none;min-width:36px;min-height:36px;padding:0;background:none;border:none;box-shadow:none;opacity:.35;filter:grayscale(1)}',
    '.hud-khung button.bk-ghim.bk-on,.bk-ghim.bk-on{opacity:1;filter:none}',
    '.bk-the{padding:4px 0 8px 40px}',
    '.bk-trong{color:var(--muc-nhat);padding:16px 4px;text-align:center}',
    '.hud-khung button.bk-them,.bk-them{margin:8px auto;min-height:32px}',
    '@media (max-width:700px){.bk-the{padding-left:0}.bk-sel{flex-basis:100%}}'
  ].join('');

  // Mở hộp SAU khi cú bấm xử lý xong (setTimeout): mở ngay trong lúc bấm thì chính cú bấm đó có thể rơi vào nền hộp mới
  // và đóng hộp liền (bấm lúc được lúc không, bấm đúp mới mở). Hộp lớn không đóng khi bấm nền; chặn mở chồng 2 hộp.
  var DANG_MO = null;
  function moBachKhoa(e) {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    if (DANG_MO) return;
    DANG_MO = 'cho';
    setTimeout(moHop, 0);
  }
  function moHop() {
    try {
      var m = MOD.ui.kit.modal({
        title: '📖 Bách Khoa Vật Phẩm', size: 'lg',
        mount: function (h) {
          h.style.flex = '1 1 auto'; h.style.minHeight = '0'; h.style.overflowY = 'auto';
          var doc = h.ownerDocument, st = doc.createElement('style');
          st.textContent = CSS;
          h.appendChild(st);
          var goc = doc.createElement('div');
          h.appendChild(goc);
          try { render(html`<${App} />`, goc); } catch (e) { MOD.log('Lỗi vẽ Bách Khoa: ' + loiCua(e)); goc.textContent = 'Lỗi vẽ Bách Khoa: ' + loiCua(e); }
          return function () { try { render(null, goc); } catch (e) { /* bỏ qua */ } };
        }
      });
      DANG_MO = m || null;
      var xong = function () { DANG_MO = null; };
      if (m && m.closed && typeof m.closed.then === 'function') m.closed.then(xong, xong); else DANG_MO = null;
    } catch (e) { DANG_MO = null; MOD.log('Không mở được Bách Khoa: ' + loiCua(e)); }
  }

  // Nút mở: dùng nút của game (kit.button) và mở ngay khi NHẤN XUỐNG (pointerdown). Trước đây khi nhấn, khung panel xô lệch
  // nên nhả chuột rơi ra ngoài nút và cú bấm bị mất. Bàn phím (Enter / Space) vẫn đi qua onClick; DANG_MO chặn mở 2 lần.
  function mountPanel(host) {
    var doc = host.ownerDocument, nut = null;
    host.textContent = '';
    var p = doc.createElement('p');
    p.className = 'hud-phu';
    p.style.margin = '0 0 6px';
    p.textContent = soDep(danhSach().length) + ' món · tìm, lọc, ghim món muốn săn';
    host.appendChild(p);
    try { nut = MOD.ui.kit.button({ text: '📖 Mở Bách Khoa', kind: 'chinh', onClick: function () { moBachKhoa(); } }); } catch (e) { nut = null; }
    if (!nut) {
      nut = doc.createElement('button');
      nut.type = 'button';
      nut.textContent = '📖 Mở Bách Khoa';
      nut.addEventListener('click', moBachKhoa);
    }
    nut.addEventListener('pointerdown', function (e) { if (e.button === 0 || e.pointerType !== 'mouse') moBachKhoa(e); });
    host.appendChild(nut);
    return function () { try { if (nut && typeof nut.destroy === 'function') nut.destroy(); } catch (e) { /* bỏ qua */ } };
  }

  function boot(tuTien, mod) {
    TT = tuTien; MOD = mod;
    mod.addAction('ghim', hanhDongGhim);
    mod.ui.addPanel({ id: 'bach_khoa', title: 'Bách Khoa Vật Phẩm', mount: mountPanel });
  }

  (window.tuTienMods = window.tuTienMods || []).push({
    id: MOD_ID, name: 'Bách Khoa Vật Phẩm', version: PHIEN_BAN, apiVersion: 1,
    author: 'Tai Nguyen Van',
    description: 'Tra cứu mọi vật phẩm: tìm, lọc theo loại / phẩm / hệ / ngự linh, xem thẻ vật phẩm, ghim món muốn săn.',
    url: 'https://github.com/taivn-bean/van-kiep-tu-tien-mods',
    boot: boot, ready: function (tuTien, mod) { TT = tuTien; MOD = mod; }
  });
})();
