CREATE USER auth_user WITH PASSWORD 'auth_password';
CREATE USER user_user WITH PASSWORD 'user_password';
CREATE USER image_user WITH PASSWORD 'image_password';

CREATE DATABASE auth_db OWNER auth_user;
CREATE DATABASE user_db OWNER user_user;
CREATE DATABASE image_db OWNER image_user;

GRANT ALL PRIVILEGES ON DATABASE auth_db TO auth_user;
GRANT ALL PRIVILEGES ON DATABASE user_db TO user_user;
GRANT ALL PRIVILEGES ON DATABASE image_db TO image_user;
