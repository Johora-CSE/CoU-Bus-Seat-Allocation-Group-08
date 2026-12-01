CREATE TABLE IF NOT EXISTS notification (
 notification_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 user_id INT NOT NULL, title VARCHAR(255) NOT NULL, message TEXT NOT NULL,
 notification_type VARCHAR(64) NOT NULL, reference_id INT,
 is_critical TINYINT NOT NULL CHECK (is_critical IN (0,1)),
 is_read TINYINT NOT NULL DEFAULT 0 CHECK (is_read IN (0,1)),
 created_at DATETIME(3) NOT NULL, delivery_status VARCHAR(20) NOT NULL DEFAULT 'SENT',
 data JSON NULL,
 INDEX notification_history(user_id,created_at,notification_id)
);

CREATE TABLE IF NOT EXISTS notification_preference (
 preference_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,user_id INT NOT NULL,
 category VARCHAR(64) NOT NULL,is_enabled TINYINT NOT NULL DEFAULT 1 CHECK (is_enabled IN (0,1)),
 reminder_minutes_before INT NOT NULL DEFAULT 60 CHECK(reminder_minutes_before IN (15,30,60,120)),
 UNIQUE KEY user_category(user_id,category)
);

CREATE TABLE IF NOT EXISTS booking (
 id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,user_id INT NOT NULL,
 route VARCHAR(255) NOT NULL,seat VARCHAR(20) NOT NULL,boarding VARCHAR(255) NOT NULL,
 departure BIGINT NOT NULL,status VARCHAR(30) NOT NULL,
 INDEX departure_idx(departure)
);

CREATE TABLE IF NOT EXISTS offer (
 id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,user_id INT NOT NULL,route VARCHAR(255) NOT NULL,
 seat VARCHAR(20) NOT NULL,expires BIGINT NOT NULL,status VARCHAR(30) NOT NULL,departure BIGINT,
 INDEX offer_expiry(status,expires)
);

CREATE TABLE IF NOT EXISTS device_token (
 token_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,user_id INT NOT NULL,
 fcm_token VARCHAR(1024) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
 platform VARCHAR(20) NOT NULL,updated_at DATETIME(3) NOT NULL
);

CREATE TABLE IF NOT EXISTS notification_log (
 log_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 notification_id INT NOT NULL,
 channel VARCHAR(20) NOT NULL,status VARCHAR(20) NOT NULL,attempt_count INT NOT NULL,
 last_attempt_at DATETIME(3) NOT NULL,error_message TEXT,device_token_id INT,
 CONSTRAINT notification_log_notification_fk FOREIGN KEY(notification_id) REFERENCES notification(notification_id),
 INDEX delivery_queue(channel,status,last_attempt_at)
);

CREATE TABLE IF NOT EXISTS event_key (event_id VARCHAR(255) PRIMARY KEY);

CREATE TABLE IF NOT EXISTS notification_contact (
 user_id INT PRIMARY KEY, email VARCHAR(254) NOT NULL
);
