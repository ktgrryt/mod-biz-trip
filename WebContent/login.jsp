<%--
  Created by IntelliJ IDEA.
  User: kieran
  Date: 13/04/2023
  Time: 16:42
  To change this template use File | Settings | File Templates.
--%>
<%@ page contentType="text/html;charset=UTF-8" language="java" session="false"%>
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ログイン - 出張手配システム</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body class="login-page">

    <main class="login">
        <div class="login__brand">
            <img src="images/app-logo.svg" width="48" height="48" alt="">
            <h1 class="login__title">出張手配システム</h1>
            <p class="login__sub">Business Travel Desk</p>
        </div>

        <div class="card login__card">
            <h2 class="card__title">ログイン</h2>

            <!-- When app security is turned on, use j_security_check as th form action -->
            <!-- <form action="j_security_check"> -->
            <form action="/businesstrip">
                <div class="field">
                    <label class="field__label" for="j_username">ユーザーID</label>
                    <input class="control" id="j_username" type="text" name="j_username"
                           autocomplete="username" autofocus>
                </div>

                <div class="field">
                    <label class="field__label" for="j_password">パスワード</label>
                    <input class="control" id="j_password" type="password" name="j_password"
                           autocomplete="off">
                </div>

                <button type="submit" class="btn btn--primary login__submit">ログイン</button>
            </form>
        </div>

        <p class="login__note">社内システムです。許可された方のみご利用ください。</p>
    </main>

</body>
</html>
