package com.portofolioahmadtr.wallet_app.config;

import javax.sql.DataSource;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;

/** Initialize the isolated H2 demo from the same baseline as Flyway before seeding users. */
@Component
@Profile("helipod")
@Order(Ordered.HIGHEST_PRECEDENCE)
public class HelipodDatabase implements ApplicationRunner {
    private final DataSource dataSource;

    public HelipodDatabase(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(ApplicationArguments args) {
        JdbcTemplate jdbc = new JdbcTemplate(dataSource);
        Long tables = jdbc.queryForObject(
                "select count(*) from information_schema.tables where table_schema = 'public' and table_name = 'users'",
                Long.class);
        if (Long.valueOf(0).equals(tables)) {
            new ResourceDatabasePopulator(new ClassPathResource("db/migration/V1__init.sql"))
                    .execute(dataSource);
        }
    }
}
